'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const express = require('express');
const helmet = require('helmet');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required. Link the Railway Postgres service to this service.');
  process.exit(1);
}

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: '32kb' }));

const PG_CA_CERT_PEM = String(process.env.PG_CA_CERT_PEM || '').replace(/\r\n/g, '\n').trim();
if (!PG_CA_CERT_PEM) {
  console.error('PG_CA_CERT_PEM is required. PostgreSQL certificate verification will not be disabled.');
  process.exit(1);
}
let postgresCaCertificate;
try {
  postgresCaCertificate = new crypto.X509Certificate(PG_CA_CERT_PEM);
  if (!postgresCaCertificate.ca) throw new Error('The configured certificate is not a CA certificate.');
  if (Date.parse(postgresCaCertificate.validTo) <= Date.now()) throw new Error('The configured CA certificate has expired.');
} catch (error) {
  console.error('PG_CA_CERT_PEM is invalid:', error.message);
  process.exit(1);
}
const postgresSSL = { ca: PG_CA_CERT_PEM, rejectUnauthorized: true };

// Remove URL-level SSL parameters so pg-connection-string cannot override
// the explicitly pinned CA object passed below.
const DB_CONNECTION_STRING = (() => {
  try {
    const url = new URL(DATABASE_URL);
    for (const key of ['ssl', 'sslmode', 'sslcert', 'sslkey', 'sslrootcert']) {
      url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return DATABASE_URL;
  }
})();

const pool = new Pool({
  connectionString: DB_CONNECTION_STRING,
  ssl: postgresSSL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

const ROLE_DEFINITIONS = [
  ['owner','Основатель'], ['proprietor','Владелец'], ['deputy_founder','Зам.Основателя'],
  ['chief_admin','Г.А'], ['deputy_chief_admin','ЗГА'], ['curator','Куратор'],
  ['senior_admin','Ст.Администратор'], ['admin','Администратор'], ['junior_admin','Мл.Администратор'],
  ['senior_moderator','Ст.Модератор'], ['moderator','Модератор'], ['junior_moderator','Мл.Модератор'],
  ['senior_supervisor','Старший Следящий'], ['supervisor','Следящий'], ['junior_supervisor','Мл.Следящий'], ['user','Участник']
];
const ROLE_LEVEL = Object.fromEntries(ROLE_DEFINITIONS.map(([role], index) => [role, ROLE_DEFINITIONS.length-index-1]));
const VALID_ROLES = ROLE_DEFINITIONS.map(([role]) => role);
const VALID_ASSIGNABLE_ROLES = VALID_ROLES.filter(role => role !== 'owner');
const VALID_REPLY_ROLES = ['global', ...VALID_ROLES];
const dummyPasswordHash = bcrypt.hash('invalid-login-dummy-secret', 12);

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      login TEXT NOT NULL,
      login_normalized TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('owner','proprietor','deputy_founder','chief_admin','deputy_chief_admin','curator','senior_admin','admin','junior_admin','senior_moderator','moderator','junior_moderator','senior_supervisor','supervisor','junior_supervisor','user')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS login_attempts (
      login_normalized TEXT PRIMARY KEY,
      attempt_count INTEGER NOT NULL,
      window_started_at TIMESTAMPTZ NOT NULL,
      locked_until TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS ip_login_attempts (
      ip_hash TEXT PRIMARY KEY,
      attempt_count INTEGER NOT NULL,
      window_started_at TIMESTAMPTZ NOT NULL,
      locked_until TIMESTAMPTZ
    );
    CREATE TABLE IF NOT EXISTS ip_action_limits (
      ip_hash TEXT NOT NULL,
      action TEXT NOT NULL CHECK (action IN ('account_creation','login')),
      next_allowed_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (ip_hash, action)
    );
    CREATE TABLE IF NOT EXISTS ip_state_rate_limits (
      ip_hash TEXT PRIMARY KEY,
      window_started_at TIMESTAMPTZ NOT NULL,
      request_count INTEGER NOT NULL CHECK (request_count >= 0)
    );
    CREATE TABLE IF NOT EXISTS user_action_limits (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      action TEXT NOT NULL CHECK (action IN ('reply','account_delete')),
      next_allowed_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (user_id, action)
    );
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS forum_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    INSERT INTO forum_settings(key,value) VALUES ('replyMinRole','user')
      ON CONFLICT (key) DO NOTHING;
    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
      author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL DEFAULT 'Удалённый пользователь',
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      locked BOOLEAN NOT NULL DEFAULT FALSE,
      reply_min_role TEXT NOT NULL DEFAULT 'global'
        CHECK (reply_min_role IN ('global','owner','proprietor','deputy_founder','chief_admin','deputy_chief_admin','curator','senior_admin','admin','junior_admin','senior_moderator','moderator','junior_moderator','senior_supervisor','supervisor','junior_supervisor','user')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS replies (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL DEFAULT 'Удалённый пользователь',
      body TEXT NOT NULL,
      reply_to_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS reply_attachments (
      id TEXT PRIMARY KEY,
      reply_id TEXT NOT NULL REFERENCES replies(id) ON DELETE CASCADE,
      mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg','image/png','image/webp','image/gif')),
      size_bytes INTEGER NOT NULL CHECK (size_bytes BETWEEN 1 AND 5242880),
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS reply_attachments_reply_created_idx ON reply_attachments(reply_id,created_at ASC);
    CREATE INDEX IF NOT EXISTS topics_category_created_idx ON topics(category_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS replies_topic_created_idx ON replies(topic_id, created_at ASC);
    CREATE INDEX IF NOT EXISTS users_role_idx ON users(role);
    CREATE INDEX IF NOT EXISTS ip_action_limits_expiry_idx ON ip_action_limits(next_allowed_at);
    CREATE INDEX IF NOT EXISTS ip_login_attempts_window_idx ON ip_login_attempts(window_started_at);
    CREATE INDEX IF NOT EXISTS ip_state_rate_limits_window_idx ON ip_state_rate_limits(window_started_at);
    CREATE INDEX IF NOT EXISTS user_action_limits_expiry_idx ON user_action_limits(next_allowed_at);
  `);

  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_data BYTEA;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_mime TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_updated_at TIMESTAMPTZ;
    ALTER TABLE user_action_limits DROP CONSTRAINT IF EXISTS user_action_limits_action_check;
    ALTER TABLE user_action_limits ADD CONSTRAINT user_action_limits_action_check
      CHECK (action IN ('reply','account_delete','owner_password_reset'));
  `);

  // Migrate existing role values and add author snapshots before any account can be deleted.
  await pool.query(`
    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
    UPDATE users SET role='moderator' WHERE role='mod';
    ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('owner','proprietor','deputy_founder','chief_admin','deputy_chief_admin','curator','senior_admin','admin','junior_admin','senior_moderator','moderator','junior_moderator','senior_supervisor','supervisor','junior_supervisor','user'));

    ALTER TABLE topics DROP CONSTRAINT IF EXISTS topics_reply_min_role_check;
    UPDATE topics SET reply_min_role='moderator' WHERE reply_min_role='mod';
    ALTER TABLE topics ADD CONSTRAINT topics_reply_min_role_check CHECK (reply_min_role IN ('global','owner','proprietor','deputy_founder','chief_admin','deputy_chief_admin','curator','senior_admin','admin','junior_admin','senior_moderator','moderator','junior_moderator','senior_supervisor','supervisor','junior_supervisor','user'));
    UPDATE forum_settings SET value='moderator' WHERE key='replyMinRole' AND value='mod';

    ALTER TABLE topics ADD COLUMN IF NOT EXISTS author_name TEXT;
    UPDATE topics t SET author_name=u.login FROM users u
      WHERE t.author_id=u.id AND t.author_name IS NULL;
    UPDATE topics SET author_name='Удалённый пользователь' WHERE author_name IS NULL;
    ALTER TABLE topics ALTER COLUMN author_name SET NOT NULL;
    ALTER TABLE topics ALTER COLUMN author_id DROP NOT NULL;
    ALTER TABLE topics DROP CONSTRAINT IF EXISTS topics_author_id_fkey;
    ALTER TABLE topics ADD CONSTRAINT topics_author_id_fkey
      FOREIGN KEY(author_id) REFERENCES users(id) ON DELETE SET NULL;

    ALTER TABLE replies ADD COLUMN IF NOT EXISTS author_name TEXT;
    UPDATE replies r SET author_name=u.login FROM users u
      WHERE r.author_id=u.id AND r.author_name IS NULL;
    UPDATE replies SET author_name='Удалённый пользователь' WHERE author_name IS NULL;
    ALTER TABLE replies ALTER COLUMN author_name SET NOT NULL;
    ALTER TABLE replies ALTER COLUMN author_id DROP NOT NULL;
    ALTER TABLE replies DROP CONSTRAINT IF EXISTS replies_author_id_fkey;
    ALTER TABLE replies ADD CONSTRAINT replies_author_id_fkey
      FOREIGN KEY(author_id) REFERENCES users(id) ON DELETE SET NULL;

    ALTER TABLE replies ADD COLUMN IF NOT EXISTS reply_to_id TEXT;
    DO $
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname='replies_reply_to_id_fkey'
      ) THEN
        ALTER TABLE replies ADD CONSTRAINT replies_reply_to_id_fkey
          FOREIGN KEY(reply_to_id) REFERENCES replies(id) ON DELETE SET NULL;
      END IF;
    END $;
    CREATE INDEX IF NOT EXISTS replies_reply_to_idx ON replies(reply_to_id);
  `);
}

function normalizeLogin(value) {
  return String(value || '').trim().toLocaleLowerCase('ru');
}
function validLogin(value) {
  return /^[\p{L}\p{N}_-]{3,24}$/u.test(String(value || '').trim());
}
function validPassword(value) {
  if (typeof value !== 'string') return false;
  const length = [...value].length;
  return length >= 10 && length <= 128;
}

const PASSWORD_HASH_PREFIX = 'bcrypt-sha256-v1$';
function passwordMaterial(value) {
  return crypto.createHash('sha256')
    .update('forum-popitka-password-v1\\0', 'utf8')
    .update(value, 'utf8')
    .digest('hex');
}
async function hashPassword(value) {
  const hash = await bcrypt.hash(passwordMaterial(value), 12);
  return PASSWORD_HASH_PREFIX + hash;
}
async function verifyPassword(value, storedHash) {
  if (typeof storedHash === 'string' && storedHash.startsWith(PASSWORD_HASH_PREFIX)) {
    return bcrypt.compare(passwordMaterial(value), storedHash.slice(PASSWORD_HASH_PREFIX.length));
  }
  // Legacy bcrypt silently ignores bytes after byte 72. Reject ambiguous input
  // on every endpoint (login, deletion and founder re-auth), not only at login.
  if (typeof value !== 'string' || Buffer.byteLength(value, 'utf8') >= 72) return false;
  return bcrypt.compare(value, storedHash);
}
function clientIpHash(req) {
  // Railway's public edge replaces X-Real-IP with the visitor's actual IP.
  // Never trust a raw X-Forwarded-For value for security limits.
  let ip = String(req.get('x-real-ip') || '').trim();
  if (net.isIP(ip) === 0) ip = String(req.socket?.remoteAddress || 'unknown').trim();
  ip = ip.toLowerCase();
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  return crypto.createHash('sha256').update(ip, 'utf8').digest('hex');
}
async function claimIpCooldown(client, ipHash, action, cooldownMs, now = new Date()) {
  const current = await client.query(
    'SELECT next_allowed_at FROM ip_action_limits WHERE ip_hash=$1 AND action=$2 FOR UPDATE',
    [ipHash, action]
  );
  if (current.rowCount) {
    const nextAllowedAt = new Date(current.rows[0].next_allowed_at);
    if (nextAllowedAt > now) {
      return Math.max(1, Math.ceil((nextAllowedAt.getTime() - now.getTime()) / 1000));
    }
  }
  await client.query(
    `INSERT INTO ip_action_limits(ip_hash,action,next_allowed_at)
     VALUES($1,$2,$3)
     ON CONFLICT(ip_hash,action) DO UPDATE SET next_allowed_at=EXCLUDED.next_allowed_at`,
    [ipHash, action, new Date(now.getTime() + cooldownMs)]
  );
  return 0;
}
async function claimUserCooldown(client, userId, action, cooldownMs, now = new Date()) {
  await client.query(
    'SELECT pg_advisory_xact_lock(hashtext($1)::bigint)',
    ['user-action:' + userId + ':' + action]
  );
  const current = await client.query(
    'SELECT next_allowed_at FROM user_action_limits WHERE user_id=$1 AND action=$2 FOR UPDATE',
    [userId, action]
  );
  if (current.rowCount) {
    const nextAllowedAt = new Date(current.rows[0].next_allowed_at);
    if (nextAllowedAt > now) {
      return Math.max(1, Math.ceil((nextAllowedAt.getTime() - now.getTime()) / 1000));
    }
  }
  await client.query(
    `INSERT INTO user_action_limits(user_id,action,next_allowed_at)
     VALUES($1,$2,$3)
     ON CONFLICT(user_id,action) DO UPDATE SET next_allowed_at=EXCLUDED.next_allowed_at`,
    [userId, action, new Date(now.getTime() + cooldownMs)]
  );
  return 0;
}
async function claimStateReadLimit(req, limit = 120, windowMs = 60000) {
  const ipHash = clientIpHash(req);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1)::bigint)',
      ['state-read:' + ipHash]
    );
    const result = await client.query(
      'SELECT window_started_at,request_count FROM ip_state_rate_limits WHERE ip_hash=$1 FOR UPDATE',
      [ipHash]
    );
    const now = new Date();
    const row = result.rows[0];
    if (row && new Date(row.window_started_at).getTime() + windowMs > now.getTime()) {
      if (row.request_count >= limit) {
        const retryAfter = Math.max(1, Math.ceil((new Date(row.window_started_at).getTime() + windowMs - now.getTime()) / 1000));
        await client.query('COMMIT');
        return retryAfter;
      }
      await client.query(
        'UPDATE ip_state_rate_limits SET request_count=request_count+1 WHERE ip_hash=$1',
        [ipHash]
      );
    } else {
      await client.query(
        `INSERT INTO ip_state_rate_limits(ip_hash,window_started_at,request_count)
         VALUES($1,$2,1)
         ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=EXCLUDED.window_started_at,request_count=1`,
        [ipHash, now]
      );
    }
    await client.query('COMMIT');
    return 0;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
function pageOffset(req, key, skipKey) {
  if (req.query[skipKey] === '1') return null;
  const raw = req.query[key];
  const value = raw === undefined ? 0 : Number(raw);
  if (!Number.isSafeInteger(value) || value < 0 || value > 10000000) return NaN;
  return value;
}
async function readPage(sql, offset, pageSize) {
  if (offset === null) return { rows: [], hasMore: false };
  const result = await pool.query(sql, [pageSize + 1, offset]);
  const hasMore = result.rows.length > pageSize;
  return { rows: hasMore ? result.rows.slice(0, pageSize) : result.rows, hasMore };
}
async function establishSession(req, userId) {
  await new Promise((resolve, reject) => {
    req.session.regenerate(error => error ? reject(error) : resolve());
  });
  req.session.userId = userId;
  await new Promise((resolve, reject) => {
    req.session.save(error => error ? reject(error) : resolve());
  });
}
async function cleanupExpiredLimitRecords() {
  await Promise.all([
    pool.query("DELETE FROM ip_action_limits WHERE next_allowed_at < NOW() - INTERVAL '1 day'"),
    pool.query("DELETE FROM ip_login_attempts WHERE window_started_at < NOW() - INTERVAL '1 day'"),
    pool.query("DELETE FROM ip_state_rate_limits WHERE window_started_at < NOW() - INTERVAL '1 day'"),
    pool.query("DELETE FROM user_action_limits WHERE next_allowed_at < NOW() - INTERVAL '1 day'")
  ]);
}
function roleAtLeast(actual, required) {
  return (ROLE_LEVEL[actual] ?? -1) >= (ROLE_LEVEL[required] ?? 99);
}
function publicUser(row) {
  const avatarVersion = row.avatar_updated_at ? new Date(row.avatar_updated_at).getTime() : 0;
  return { id: row.id, login: row.login, role: row.role, joined: new Date(row.created_at).getTime(), avatarUrl: row.avatar_mime ? '/api/users/' + encodeURIComponent(row.id) + '/avatar?v=' + avatarVersion : null };
}
function asyncRoute(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
function requireAuth(req, res, next) {
  asyncRoute(async (req, res, next) => {
    if (!req.session.userId) return res.status(401).json({ error: 'Требуется вход в аккаунт.' });
    const result = await pool.query(
      'SELECT id, login, role, created_at, avatar_mime, avatar_updated_at FROM users WHERE id=$1',
      [req.session.userId]
    );
    if (!result.rowCount) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: 'Сессия больше не действительна.' });
    }
    req.user = publicUser(result.rows[0]);
    next();
  })(req, res, next);
}
function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Недостаточно прав для этого действия.' });
    }
    next();
  };
}
function requireAtLeastRole(role) {
  return (req, res, next) => {
    if (!req.user || !roleAtLeast(req.user.role, role)) {
      return res.status(403).json({ error: 'Недостаточно прав для этого действия.' });
    }
    next();
  };
}
function checkSameOrigin(req, res, next) {
  const expectedHost = req.get('host');
  const expectedProtocol = req.secure ? 'https:' : 'http:';
  const origin = req.get('origin');
  const referer = req.get('referer');

  if (origin) {
    try {
      const parsed = new URL(origin);
      if (parsed.host !== expectedHost || parsed.protocol !== expectedProtocol) {
        return res.status(403).json({ error: 'Запрос отклонён: неверный источник.' });
      }
    } catch {
      return res.status(403).json({ error: 'Некорректный источник запроса.' });
    }
    return next();
  }

  if (req.get('sec-fetch-site') === 'same-origin') return next();
  if (referer) {
    try {
      const parsed = new URL(referer);
      if (parsed.host === expectedHost && parsed.protocol === expectedProtocol) return next();
    } catch {
      // Invalid Referer is rejected below.
    }
  }
  return res.status(403).json({ error: 'Запрос отклонён: не удалось подтвердить источник.' });
}
app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return checkSameOrigin(req, res, next);
  next();
});

app.use(session({
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true,
    pruneSessionInterval: 15 * 60
  }),
  name: 'mo.sid',
  secret: process.env.SESSION_SECRET || crypto.randomBytes(48).toString('hex'),
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: 'auto',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

app.get('/api/health', asyncRoute(async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, service: 'forum-api', database: 'connected' });
}));

app.get('/api/setup/status', asyncRoute(async (req, res) => {
  const result = await pool.query("SELECT EXISTS(SELECT 1 FROM users WHERE role='owner') AS has_owner");
  res.json({ setupNeeded: !result.rows[0].has_owner });
}));

app.post('/api/setup/owner', asyncRoute(async (req, res) => {
  const login = String(req.body?.login || '').trim();
  const password = req.body?.password;
  if (!validLogin(login)) return res.status(400).json({ error: 'Логин: от 3 до 24 символов, буквы, цифры, _ или -.' });
  if (!validPassword(password)) return res.status(400).json({ error: 'Пароль должен содержать от 10 до 128 символов.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [72819461]);
    const existing = await client.query("SELECT id FROM users WHERE role='owner' LIMIT 1");
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Аккаунт основателя уже создан. Первоначальная настройка закрыта.' });
    }
    const normalized = normalizeLogin(login);
    const duplicate = await client.query('SELECT id FROM users WHERE login_normalized=$1', [normalized]);
    if (duplicate.rowCount) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Этот логин уже занят.' });
    }
    const ipHash = clientIpHash(req);
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', ['ip-action:account_creation:' + ipHash]);
    const retryAfter = await claimIpCooldown(client, ipHash, 'account_creation', 120000);
    if (retryAfter) {
      await client.query('ROLLBACK');
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'С одного IP можно создавать аккаунт не чаще одного раза в 2 минуты. Повторите через ' + retryAfter + ' сек.'
      });
    }
    const id = crypto.randomUUID();
    const hash = await hashPassword(password);
    const inserted = await client.query(
      "INSERT INTO users(id,login,login_normalized,password_hash,role) VALUES($1,$2,$3,$4,'owner') RETURNING id,login,role,created_at",
      [id, login, normalized, hash]
    );
    await client.query('COMMIT');
    await establishSession(req, id);
    res.status(201).json({ user: publicUser(inserted.rows[0]) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const login = String(req.body?.login || '').trim();
  const password = req.body?.password;
  if (!validLogin(login)) return res.status(400).json({ error: 'Логин: от 3 до 24 символов, буквы, цифры, _ или -.' });
  if (!validPassword(password)) return res.status(400).json({ error: 'Пароль должен содержать от 10 до 128 символов.' });
  const owner = await pool.query("SELECT id FROM users WHERE role='owner' LIMIT 1");
  if (!owner.rowCount) return res.status(403).json({ error: 'Сначала основатель должен завершить первоначальную настройку форума.' });

  const ipHash = clientIpHash(req);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', ['ip-action:account_creation:' + ipHash]);
    const retryAfter = await claimIpCooldown(client, ipHash, 'account_creation', 120000);
    if (retryAfter) {
      await client.query('ROLLBACK');
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'С одного IP можно создавать аккаунт не чаще одного раза в 2 минуты. Повторите через ' + retryAfter + ' сек.'
      });
    }

    const id = crypto.randomUUID();
    const hash = await hashPassword(password);
    const result = await client.query(
      "INSERT INTO users(id,login,login_normalized,password_hash,role) VALUES($1,$2,$3,$4,'user') RETURNING id,login,role,created_at",
      [id, login, normalizeLogin(login), hash]
    );
    await client.query('COMMIT');
    await establishSession(req, id);
    res.status(201).json({ user: publicUser(result.rows[0]) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    if (error.code === '23505') return res.status(409).json({ error: 'Этот логин уже занят.' });
    throw error;
  } finally {
    client.release();
  }
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const login = String(req.body?.login || '').trim();
  const password = String(req.body?.password || '');
  const key = normalizeLogin(login);
  const ipHash = clientIpHash(req);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1)::bigint)', ['ip-action:login:' + ipHash]);
    const attemptResult = await client.query(
      'SELECT attempt_count,window_started_at,locked_until FROM ip_login_attempts WHERE ip_hash=$1 FOR UPDATE',
      [ipHash]
    );
    let attempt = attemptResult.rows[0] || null;
    const now = new Date();

    if (attempt?.locked_until) {
      const lockedUntil = new Date(attempt.locked_until);
      if (lockedUntil > now) {
        const seconds = Math.max(1, Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000));
        const minutes = Math.max(1, Math.ceil(seconds / 60));
        await client.query('ROLLBACK');
        res.set('Retry-After', String(seconds));
        return res.status(429).json({
          error: 'Этот IP-адрес временно заблокирован из-за трёх неверных попыток. Повторите через ' + minutes + ' мин.'
        });
      }
      await client.query('DELETE FROM ip_login_attempts WHERE ip_hash=$1', [ipHash]);
      attempt = null;
    } else if (attempt && new Date(attempt.window_started_at).getTime() + 15 * 60 * 1000 <= now.getTime()) {
      await client.query('DELETE FROM ip_login_attempts WHERE ip_hash=$1', [ipHash]);
      attempt = null;
    }

    const loginRetryAfter = await claimIpCooldown(client, ipHash, 'login', 60000, now);
    if (loginRetryAfter) {
      await client.query('ROLLBACK');
      res.set('Retry-After', String(loginRetryAfter));
      return res.status(429).json({
        error: 'С одного IP можно выполнять вход не чаще одного раза в минуту. Повторите через ' + loginRetryAfter + ' сек.'
      });
    }

    const result = await client.query(
      'SELECT id,login,role,created_at,password_hash FROM users WHERE login_normalized=$1',
      [key]
    );
    const row = result.rows[0];
    const storedHash = row ? row.password_hash : await dummyPasswordHash;
    // bcrypt silently truncates input at 72 bytes. For legacy hashes, reject
    // inputs at or above that boundary rather than accepting an ambiguous prefix.
    // These affected legacy accounts must have their password reset separately.
    const legacyInputBlocked = !!row &&
      !storedHash.startsWith(PASSWORD_HASH_PREFIX) &&
      Buffer.byteLength(password, 'utf8') >= 72;
    const matches = row
      ? (!legacyInputBlocked && await verifyPassword(password, storedHash))
      : await bcrypt.compare(password, storedHash);

    if (!matches) {
      const count = (attempt?.attempt_count || 0) + 1;
      const windowStartedAt = attempt?.window_started_at || now;
      const lockedUntil = count >= 3 ? new Date(now.getTime() + 15 * 60 * 1000) : null;
      await client.query(
        `INSERT INTO ip_login_attempts(ip_hash,attempt_count,window_started_at,locked_until)
         VALUES($1,$2,$3,$4)
         ON CONFLICT(ip_hash) DO UPDATE SET
           attempt_count=EXCLUDED.attempt_count,
           window_started_at=EXCLUDED.window_started_at,
           locked_until=EXCLUDED.locked_until`,
        [ipHash, count, windowStartedAt, lockedUntil]
      );
      await client.query('COMMIT');
      if (lockedUntil) {
        res.set('Retry-After', '900');
        return res.status(429).json({
          error: 'Три неверные попытки. Этот IP-адрес заблокирован на 15 минут.'
        });
      }
      if (legacyInputBlocked) {
        return res.status(401).json({
          error: 'Пароль этого аккаунта создан по старой схеме bcrypt. Для безопасного входа требуется сброс пароля основателем.'
        });
      }
      return res.status(401).json({
        error: 'Неверный логин или пароль. Осталось попыток: ' + (3 - count) + ' из 3.'
      });
    }

    if (!storedHash.startsWith(PASSWORD_HASH_PREFIX)) {
      const upgradedHash = await hashPassword(password);
      await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [upgradedHash, row.id]);
    }
    // Do not clear the shared IP failure counter after a successful login:
    // another account behind the same address may still be under attack.
    await client.query('COMMIT');
    await establishSession(req, row.id);
    res.json({ user: publicUser(row) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));
app.post('/api/auth/logout', requireAuth, asyncRoute(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy(error => error ? reject(error) : resolve()));
  res.clearCookie('mo.sid', { httpOnly: true, secure: 'auto', sameSite: 'lax' });
  res.json({ ok: true });
}));
app.post('/api/account/delete', requireAuth, asyncRoute(async (req, res) => {
  const password = req.body?.password;
  if (typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ error: 'Введите пароль для подтверждения удаления аккаунта.' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query('SELECT id,role,password_hash FROM users WHERE id=$1 FOR UPDATE', [req.user.id]);
    if (!result.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Аккаунт не найден.' });
    }
    const account = result.rows[0];
    if (account.role === 'owner') {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Аккаунт основателя защищён и не может быть удалён через настройки.' });
    }

    const retryAfter = await claimUserCooldown(client, account.id, 'account_delete', 5000);
    if (retryAfter) {
      await client.query('COMMIT');
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Подтверждать удаление аккаунта можно не чаще одного раза в 5 секунд. Повторите через ' + retryAfter + ' сек.'
      });
    }
    if (!await verifyPassword(password, account.password_hash)) {
      // Keep the cooldown even when the password is wrong.
      await client.query('COMMIT');
      return res.status(401).json({ error: 'Неверный пароль. Аккаунт не удалён.' });
    }
    await client.query("UPDATE topics SET author_name='Удалённый пользователь' WHERE author_id=$1", [account.id]);
    await client.query("UPDATE replies SET author_name='Удалённый пользователь' WHERE author_id=$1", [account.id]);
    await client.query("DELETE FROM user_sessions WHERE sess->>'userId'=$1", [account.id]);
    await client.query('DELETE FROM users WHERE id=$1', [account.id]);
    await client.query('COMMIT');
    await new Promise(resolve => req.session.destroy(() => resolve()));
    res.clearCookie('mo.sid', { httpOnly: true, secure: 'auto', sameSite: 'lax' });
    res.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.get('/api/me', asyncRoute(async (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const result = await pool.query('SELECT id,login,role,created_at,avatar_mime,avatar_updated_at FROM users WHERE id=$1', [req.session.userId]);
  res.json({ user: result.rowCount ? publicUser(result.rows[0]) : null });
}));

app.get('/api/users/:id/avatar', asyncRoute(async (req, res) => {
  const result = await pool.query('SELECT avatar_data FROM users WHERE id=$1', [req.params.id]);
  if (!result.rowCount || !result.rows[0].avatar_data) return res.status(404).json({ error: 'Аватар не найден.' });
  res.set('Content-Type', 'image/jpeg');
  res.set('Cache-Control', 'private, no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  res.send(result.rows[0].avatar_data);
}));

app.put('/api/me/avatar', requireAuth, express.raw({ type: 'image/jpeg', limit: '400kb' }), asyncRoute(async (req, res) => {
  const image = req.body;
  if (!Buffer.isBuffer(image) || image.length < 3 || image[0] !== 255 || image[1] !== 216 || image[2] !== 255) return res.status(400).json({ error: 'Выберите изображение JPEG.' });
  const result = await pool.query('UPDATE users SET avatar_data=$1,avatar_mime=$2,avatar_updated_at=NOW() WHERE id=$3 RETURNING id,login,role,created_at,avatar_mime,avatar_updated_at', [image, 'image/jpeg', req.user.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Аккаунт не найден.' });
  res.json({ user: publicUser(result.rows[0]) });
}));

const REPLY_IMAGE_TYPES = ['image/jpeg','image/png','image/webp','image/gif'];
const MAX_REPLY_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_REPLY_IMAGES = 3;

function validReplyImage(data, mimeType) {
  if (!Buffer.isBuffer(data) || data.length < 12 || data.length > MAX_REPLY_IMAGE_BYTES) return false;
  if (mimeType === 'image/jpeg') return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (mimeType === 'image/png') return data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mimeType === 'image/gif') return data.subarray(0,6).toString('ascii') === 'GIF87a' || data.subarray(0,6).toString('ascii') === 'GIF89a';
  if (mimeType === 'image/webp') return data.subarray(0,4).toString('ascii') === 'RIFF' && data.subarray(8,12).toString('ascii') === 'WEBP';
  return false;
}

app.get('/api/reply-media/:id', asyncRoute(async (req, res) => {
  const result = await pool.query('SELECT mime_type,data FROM reply_attachments WHERE id=$1', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Изображение не найдено.' });
  res.set('Content-Type', result.rows[0].mime_type);
  res.set('Cache-Control', 'public, max-age=86400');
  res.set('X-Content-Type-Options', 'nosniff');
  res.send(result.rows[0].data);
}));

app.post('/api/replies/:id/media', requireAuth,
  express.raw({ type: REPLY_IMAGE_TYPES, limit: '5mb' }),
  asyncRoute(async (req, res) => {
    const mimeType = String(req.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
    if (!REPLY_IMAGE_TYPES.includes(mimeType)) {
      return res.status(415).json({ error: 'Поддерживаются только JPEG, PNG, WebP и GIF.' });
    }
    const image = req.body;
    if (!validReplyImage(image, mimeType)) {
      return res.status(400).json({ error: 'Файл не является корректным изображением или превышает 5 МБ.' });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const ownedReply = await client.query(
        'SELECT id FROM replies WHERE id=$1 AND author_id=$2 FOR UPDATE',
        [req.params.id, req.user.id]
      );
      if (!ownedReply.rowCount) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Ответ не найден или вы не являетесь его автором.' });
      }
      const count = await client.query(
        'SELECT COUNT(*)::int AS total FROM reply_attachments WHERE reply_id=$1',
        [req.params.id]
      );
      if (count.rows[0].total >= MAX_REPLY_IMAGES) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'К одному ответу можно прикрепить не более 3 изображений.' });
      }
      const id = crypto.randomUUID();
      await client.query(
        'INSERT INTO reply_attachments(id,reply_id,mime_type,size_bytes,data) VALUES($1,$2,$3,$4,$5)',
        [id, req.params.id, mimeType, image.length, image]
      );
      await client.query('COMMIT');
      res.status(201).json({ media: { id, url: '/api/reply-media/' + id, mimeType } });
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  })
);
app.get('/api/state', asyncRoute(async (req, res) => {
  const retryAfter = await claimStateReadLimit(req, 120, 60000);
  if (retryAfter) {
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Слишком много запросов к публичным данным. Повторите через ' + retryAfter + ' сек.'
    });
  }

  const offsets = {
    users: pageOffset(req, 'usersOffset', 'skipUsers'),
    categories: pageOffset(req, 'categoriesOffset', 'skipCategories'),
    topics: pageOffset(req, 'topicsOffset', 'skipTopics'),
    replies: pageOffset(req, 'repliesOffset', 'skipReplies')
  };
  if (Object.values(offsets).some(value => Number.isNaN(value))) {
    return res.status(400).json({ error: 'Некорректный номер страницы.' });
  }

  const [users, categories, topics, replies, setting] = await Promise.all([
    readPage('SELECT id,login,role,created_at,avatar_mime,avatar_updated_at FROM users ORDER BY created_at ASC,id ASC LIMIT $1 OFFSET $2', offsets.users, 250),
    readPage('SELECT id,name,description,created_at FROM categories ORDER BY created_at ASC,id ASC LIMIT $1 OFFSET $2', offsets.categories, 100),
    readPage(`SELECT t.id,t.title,t.body,t.locked,t.reply_min_role,t.created_at,
      t.category_id,c.name AS category,COALESCE(t.author_name,u.login,'Удалённый пользователь') AS author
      FROM topics t JOIN categories c ON c.id=t.category_id LEFT JOIN users u ON u.id=t.author_id
      ORDER BY t.created_at DESC,t.id DESC LIMIT $1 OFFSET $2`, offsets.topics, 100),
    readPage(`SELECT r.id,r.topic_id,r.author_id,r.body,r.created_at,r.reply_to_id,
      COALESCE(r.author_name,u.login,'Удалённый пользователь') AS author,
      parent.author_name AS reply_to_author,parent.body AS reply_to_body
      FROM replies r
      LEFT JOIN users u ON u.id=r.author_id
      LEFT JOIN replies parent ON parent.id=r.reply_to_id
      ORDER BY r.created_at ASC,r.id ASC LIMIT $1 OFFSET $2`, offsets.replies, 250),
    pool.query("SELECT value FROM forum_settings WHERE key='replyMinRole'")
  ]);
  const mediaRows = replies.rows.length
    ? await pool.query(
        'SELECT id,reply_id,mime_type FROM reply_attachments WHERE reply_id=ANY($1::text[]) ORDER BY created_at ASC,id ASC',
        [replies.rows.map(row => row.id)]
      )
    : { rows: [] };
  const mediaByReply = new Map();
  for (const media of mediaRows.rows) {
    if (!mediaByReply.has(media.reply_id)) mediaByReply.set(media.reply_id, []);
    mediaByReply.get(media.reply_id).push({
      id: media.id,
      url: '/api/reply-media/' + media.id,
      mimeType: media.mime_type
    });
  }

  res.json({
    user: null,
    users: users.rows.map(publicUser),
    categories: categories.rows.map(c => ({ id: c.id, name: c.name, description: c.description })),
    topics: topics.rows.map(t => ({
      id: t.id, title: t.title, body: t.body, locked: t.locked,
      replyMinRole: t.reply_min_role, category: t.category, categoryId: t.category_id,
      author: t.author, created: new Date(t.created_at).getTime(), replies: []
    })),
    replies: replies.rows.map(row => ({
      id: row.id, topicId: row.topic_id, authorId: row.author_id, author: row.author, body: row.body,
      replyToId: row.reply_to_id,
      replyToAuthor: row.reply_to_author || null,
      replyToBody: row.reply_to_body || null,
      media: mediaByReply.get(row.id) || [],
      created: new Date(row.created_at).getTime()
    })),
    pagination: {
      users: { hasMore: users.hasMore },
      categories: { hasMore: categories.hasMore },
      topics: { hasMore: topics.hasMore },
      replies: { hasMore: replies.hasMore }
    },
    replyMinRole: setting.rows[0]?.value || 'user'
  });
}));

app.post('/api/categories', requireAuth, requireRoles('owner'), asyncRoute(async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  if (!name || name.length > 60) return res.status(400).json({ error: 'Название раздела должно содержать от 1 до 60 символов.' });
  if (description.length > 240) return res.status(400).json({ error: 'Описание слишком длинное.' });
  if (name.toLocaleLowerCase('ru') === 'на рассмотрении') return res.status(400).json({ error: 'Это системный блок для заблокированных тем.' });
  try {
    const result = await pool.query(
      'INSERT INTO categories(id,name,description) VALUES($1,$2,$3) RETURNING id,name,description',
      [crypto.randomUUID(), name, description]
    );
    res.status(201).json({ category: result.rows[0] });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Раздел с таким названием уже существует.' });
    throw error;
  }
}));

app.delete('/api/categories/:id', requireAuth, requireRoles('owner'), asyncRoute(async (req, res) => {
  const result = await pool.query('DELETE FROM categories WHERE id=$1 RETURNING id', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Раздел не найден.' });
  res.json({ ok: true });
}));

app.post('/api/topics', requireAuth, requireAtLeastRole('moderator'), asyncRoute(async (req, res) => {
  const title = String(req.body?.title || '').trim();
  const body = String(req.body?.body || '').trim();
  const categoryId = String(req.body?.categoryId || '');
  const replyMinRole = VALID_REPLY_ROLES.includes(req.body?.replyMinRole) ? req.body.replyMinRole : 'global';
  if (!title || title.length > 120 || !body || body.length > 10000) return res.status(400).json({ error: 'Проверьте заголовок и текст темы.' });
  const category = await pool.query('SELECT id FROM categories WHERE id=$1', [categoryId]);
  if (!category.rowCount) return res.status(404).json({ error: 'Раздел не найден.' });
  const id = crypto.randomUUID();
  await pool.query(
    'INSERT INTO topics(id,category_id,author_id,author_name,title,body,reply_min_role) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [id, categoryId, req.user.id, req.user.login, title, body, replyMinRole]
  );
  res.status(201).json({ id });
}));

app.patch('/api/topics/:id', requireAuth, requireAtLeastRole('moderator'), asyncRoute(async (req, res) => {
  const topic = await pool.query('SELECT id,locked FROM topics WHERE id=$1', [req.params.id]);
  if (!topic.rowCount) return res.status(404).json({ error: 'Тема не найдена.' });
  const updates = req.body || {};
  if (Object.prototype.hasOwnProperty.call(updates, 'locked')) {
    if (!roleAtLeast(req.user.role, 'admin')) return res.status(403).json({ error: 'Блокировать темы могут администраторы и роли выше.' });
    if (typeof updates.locked !== 'boolean') return res.status(400).json({ error: 'Некорректное значение блокировки.' });
    await pool.query('UPDATE topics SET locked=$1 WHERE id=$2', [updates.locked, req.params.id]);
  }
  if (Object.prototype.hasOwnProperty.call(updates, 'replyMinRole')) {
    if (!roleAtLeast(req.user.role, 'moderator')) return res.status(403).json({ error: 'Недостаточно прав.' });
    if (!VALID_REPLY_ROLES.includes(updates.replyMinRole)) return res.status(400).json({ error: 'Некорректная минимальная роль.' });
    await pool.query('UPDATE topics SET reply_min_role=$1 WHERE id=$2', [updates.replyMinRole, req.params.id]);
  }
  res.json({ ok: true });
}));

app.delete('/api/topics/:id', requireAuth, requireAtLeastRole('admin'), asyncRoute(async (req, res) => {
  const result = await pool.query('DELETE FROM topics WHERE id=$1 RETURNING id', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Тема не найдена.' });
  res.json({ ok: true });
}));

app.post('/api/topics/:id/replies', requireAuth, asyncRoute(async (req, res) => {
  const body = String(req.body?.body || '').trim();
  if (!body || body.length > 5000) return res.status(400).json({ error: 'Ответ должен содержать от 1 до 5000 символов.' });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT t.id,t.locked,t.reply_min_role,s.value AS global_role
       FROM topics t CROSS JOIN forum_settings s
       WHERE t.id=$1 AND s.key='replyMinRole'`,
      [req.params.id]
    );
    if (!result.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Тема не найдена.' });
    }
    const topic = result.rows[0];
    if (topic.locked) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Тема заблокирована.' });
    }
    const minimum = topic.reply_min_role === 'global' ? topic.global_role : topic.reply_min_role;
    if (!roleAtLeast(req.user.role, minimum)) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Недостаточно прав для ответа в этой теме.' });
    }

    const retryAfter = await claimUserCooldown(client, req.user.id, 'reply', 8000);
    if (retryAfter) {
      await client.query('COMMIT');
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Отправлять ответы можно не чаще одного раза в 8 секунд. Повторите через ' + retryAfter + ' сек.'
      });
    }
    const replyToId = req.body?.replyToId == null || req.body.replyToId === ''
      ? null
      : String(req.body.replyToId).trim();
    if (replyToId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(replyToId)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Некорректная ссылка на сообщение.' });
    }
    if (replyToId) {
      const parentReply = await client.query(
        'SELECT id,topic_id FROM replies WHERE id=$1 FOR KEY SHARE',
        [replyToId]
      );
      if (!parentReply.rowCount || parentReply.rows[0].topic_id !== req.params.id) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'Сообщение, на которое вы отвечаете, не найдено в этой теме.' });
      }
    }

    const replyId = crypto.randomUUID();
    await client.query(
      'INSERT INTO replies(id,topic_id,author_id,author_name,body,reply_to_id) VALUES($1,$2,$3,$4,$5,$6)',
      [replyId, req.params.id, req.user.id, req.user.login, body, replyToId]
    );
    await client.query('COMMIT');
    res.status(201).json({ id: replyId });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.patch('/api/replies/:id', requireAuth, asyncRoute(async (req, res) => {
  const submittedBody = req.body?.body;
  if (typeof submittedBody !== 'string') {
    return res.status(400).json({ error: 'Введите текст ответа.' });
  }
  const body = submittedBody.trim();
  if (!body || body.length > 5000) {
    return res.status(400).json({ error: 'Ответ должен содержать от 1 до 5000 символов.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ownedReply = await client.query(
      'SELECT id FROM replies WHERE id=$1 AND author_id=$2 FOR UPDATE',
      [req.params.id, req.user.id]
    );
    if (!ownedReply.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Ответ не найден или вы не являетесь его автором.' });
    }

    await client.query(
      'UPDATE replies SET body=$1 WHERE id=$2 AND author_id=$3',
      [body, req.params.id, req.user.id]
    );
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.delete('/api/replies/:id', requireAuth, asyncRoute(async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const deleted = await client.query(
      'DELETE FROM replies WHERE id=$1 AND author_id=$2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!deleted.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Ответ не найден или вы не являетесь его автором.' });
    }
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.patch('/api/settings/reply-min-role', requireAuth, requireRoles('owner'), asyncRoute(async (req, res) => {
  const role = req.body?.role;
  if (!VALID_ROLES.includes(role)) return res.status(400).json({ error: 'Некорректная роль.' });
  await pool.query(
    "INSERT INTO forum_settings(key,value) VALUES('replyMinRole',$1) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value",
    [role]
  );
  res.json({ ok: true });
}));

app.patch('/api/users/:id/role', requireAuth, requireRoles('owner'), asyncRoute(async (req, res) => {
  const role = req.body?.role;
  if (!VALID_ASSIGNABLE_ROLES.includes(role)) return res.status(400).json({ error: 'Некорректная роль. Роль основателя защищена.' });
  const result = await pool.query(
    "UPDATE users SET role=$1 WHERE id=$2 AND role<>'owner' RETURNING id,login,role,created_at,avatar_mime,avatar_updated_at",
    [role, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ error: 'Участник не найден или его роль защищена.' });
  res.json({ user: publicUser(result.rows[0]) });
}));

app.patch('/api/users/:id/password', requireAuth, requireRoles('owner'), asyncRoute(async (req, res) => {
  const ownerPassword = req.body?.ownerPassword;
  const newPassword = req.body?.newPassword;
  if (typeof ownerPassword !== 'string' || ownerPassword.length === 0) {
    return res.status(400).json({ error: 'Введите текущий пароль основателя.' });
  }
  if (!validPassword(newPassword)) {
    return res.status(400).json({ error: 'Новый пароль должен содержать от 10 до 128 символов.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const ownerResult = await client.query(
      "SELECT id,password_hash FROM users WHERE id=$1 AND role='owner' FOR UPDATE",
      [req.user.id]
    );
    if (!ownerResult.rowCount) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Только основатель может сбрасывать пароли участников.' });
    }

    const retryAfter = await claimUserCooldown(client, req.user.id, 'owner_password_reset', 5000);
    if (retryAfter) {
      await client.query('COMMIT');
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Сбрасывать пароли можно не чаще одного раза в 5 секунд. Повторите через ' + retryAfter + ' сек.'
      });
    }
    if (!await verifyPassword(ownerPassword, ownerResult.rows[0].password_hash)) {
      await client.query('COMMIT');
      return res.status(401).json({ error: 'Неверный пароль основателя. Пароль участника не изменён.' });
    }

    const targetResult = await client.query(
      'SELECT id,role FROM users WHERE id=$1 FOR UPDATE',
      [req.params.id]
    );
    if (!targetResult.rowCount) {
      await client.query('COMMIT');
      return res.status(404).json({ error: 'Участник не найден.' });
    }
    if (targetResult.rows[0].role === 'owner' || targetResult.rows[0].id === req.user.id) {
      await client.query('COMMIT');
      return res.status(403).json({ error: 'Пароль защищённого аккаунта основателя нельзя менять через сброс участника.' });
    }

    const passwordHash = await hashPassword(newPassword);
    await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [passwordHash, targetResult.rows[0].id]);
    await client.query("DELETE FROM user_sessions WHERE sess->>'userId'=$1", [targetResult.rows[0].id]);
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'API-маршрут не найден.' }));
app.use('/assets', express.static(path.join(__dirname, 'assets'), { dotfiles: 'deny', maxAge: 0 }));
app.get(['/', '/index.html', '/forum.html', '/topic.html', '/create-topic.html', '/login.html', '/members.html', '/admin.html', '/owner.html', '/account.html', '/profile.html'], (req, res) => {
  const file = req.path === '/' ? 'index.html' : req.path.slice(1);
  res.sendFile(path.join(__dirname, file));
});
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error?.type === 'entity.too.large' || error?.status === 413) {
    return res.status(413).json({ error: 'Изображение слишком большое. Максимальный размер аватара — 400 КБ.' });
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректное тело запроса.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

initDatabase().then(async () => {
  await cleanupExpiredLimitRecords().catch(error => console.error('Initial limit cleanup failed:', error));
  const cleanupTimer = setInterval(() => {
    cleanupExpiredLimitRecords().catch(error => console.error('Scheduled limit cleanup failed:', error));
  }, 60 * 60 * 1000);
  cleanupTimer.unref();
  app.listen(PORT, '0.0.0.0', () => console.log('Forum server listening on port ' + PORT));
}).catch(error => {
  console.error('Database initialization failed:', error);
  process.exit(1);
});

process.on('SIGTERM', async () => {
  await pool.end().catch(() => {});
  process.exit(0);
});
