(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='bd_forum_v1';
const CATEGORIES=[
{name:'Объявления',icon:'📌',description:'Новости, важные сообщения и события сообщества.'},
{name:'Общение',icon:'💬',description:'Знакомства, разговоры и повседневные темы.'},
{name:'Идеи и предложения',icon:'✨',description:'Предлагайте идеи и помогайте развивать группу.'},
{name:'Вопросы и помощь',icon:'🤝',description:'Задавайте вопросы и помогайте друг другу.'},
{name:'Творчество',icon:'🎨',description:'Делитесь работами, проектами и находками.'}
];
const ROLE_NAMES={owner:'Основатель',admin:'Администратор',mod:'Модератор',vip:'VIP-участник',user:'Участник'};
function loadDB(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY));
  if(saved&&Array.isArray(saved.users)&&Array.isArray(saved.topics)){
   saved.topics.forEach(t=>{
    if(!Array.isArray(t.replies))t.replies=[];
    if(t.id==='welcome'&&String(t.title||'').includes('BLACK DISTRICT')){
     t.title='Добро пожаловать в Министерство Общения';
     t.body='Это пространство для общения, идей и взаимной поддержки. Представьтесь, познакомьтесь с участниками и загляните в разделы сообщества.';
     t.category='Объявления';
    }
   });
   return saved;
  }
 }catch(e){}
 return {users:[{id:'owner',login:'owner',password:'own123',role:'owner',joined:Date.now()},{id:'admin',login:'Admin',password:'admin123',role:'admin',joined:Date.now()}],topics:[{id:'welcome',title:'Добро пожаловать в Министерство Общения',body:'Это пространство для общения, идей и взаимной поддержки. Представьтесь, познакомьтесь с участниками и загляните в разделы сообщества.',category:'Объявления',author:'Admin',created:Date.now(),replies:[]}],current:null};
}
const db=loadDB();
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('Не удалось сохранить данные в браузере. Возможно, хранилище переполнено.');return false}}
save();
function currentUser(){return db.users.find(u=>u.id===db.current)||null}
function isStaff(){return ['owner','admin','mod'].includes(currentUser()?.role)}
function date(v){const d=new Date(v);return Number.isNaN(d.getTime())?'дата неизвестна':d.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})}
function dateTime(v){const d=new Date(v);return Number.isNaN(d.getTime())?'':d.toLocaleString('ru-RU')}
function badge(role){return '<span class="pill role-'+esc(role)+'">'+esc(ROLE_NAMES[role]||'Участник')+'</span>'}
function categoryBadge(name){return '<span class="pill">'+esc(name||'Общение')+'</span>'}
function letter(name){return esc(String(name||'?').trim().charAt(0).toUpperCase()||'?')}
function topicUrl(t){return 'topic.html?id='+encodeURIComponent(t.id)}
function topicCard(t){return '<article class="topic-row"><div><h3><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a></h3><div class="topic-meta">'+categoryBadge(t.category)+' &nbsp; '+esc(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div><a class="topic-meta" href="'+topicUrl(t)+'">Открыть →</a></article>'}
function empty(title,description){return '<div class="empty-state"><strong>'+esc(title)+'</strong>'+esc(description)+'</div>'}
function shell(content){
 const u=currentUser(),page=location.pathname.split('/').pop()||'index.html';
 const items=[['index.html','Главная'],['forum.html','Обсуждения'],['members.html','Участники']];
 if(u?.role==='owner')items.push(['owner.html','Панель основателя']);
 else if(['admin','mod'].includes(u?.role))items.push(['admin.html','Администрирование']);
 const links=items.map(x=>'<a href="'+x[0]+'" class="'+(page===x[0]?'active':'')+'">'+x[1]+'</a>').join('');
 document.body.innerHTML='<header class="top"><div class="wrap nav"><a class="brand" href="index.html"><span class="logo">МО</span><span class="brand-copy"><strong>МИНИСТЕРСТВО ОБЩЕНИЯ</strong><small>Сообщество людей и идей</small></span></a><nav class="links" id="mainNav">'+links+'</nav><div class="actions">'+(u?'<span class="muted" style="font-size:12px">'+esc(u.login)+'</span><button class="btn" id="logout" type="button">Выйти</button>':'<a class="btn primary" href="login.html">Войти</a>')+'<button class="mobile-menu" id="menu" type="button" aria-label="Открыть меню" aria-expanded="false">☰</button></div></div></header><main class="wrap">'+content+'</main><footer class="footer"><div class="wrap footer-inner"><strong>Министерство Общения</strong><span>Пространство для общения, идей и взаимной поддержки.</span></div></footer>';
 $('#logout')?.addEventListener('click',()=>{db.current=null;save();location.href='index.html'});
 $('#menu')?.addEventListener('click',()=>{const n=$('#mainNav'),open=n.classList.toggle('show');$('#menu').setAttribute('aria-expanded',String(open));$('#menu').textContent=open?'×':'☰'});
}
function home(){
 const replies=db.topics.reduce((n,t)=>n+(t.replies||[]).length,0);
 const categories=CATEGORIES.map(c=>'<a class="card category" href="forum.html?category='+encodeURIComponent(c.name)+'"><span class="cat-icon">'+c.icon+'</span><div><h3>'+c.name+'</h3><p>'+c.description+'</p></div></a>').join('');
 const latest=db.topics.slice().sort((a,b)=>b.created-a.created).slice(0,5);
 shell('<section class="hero"><div class="hero-inner"><div class="eyebrow">МЕСТО, ГДЕ ВАЖЕН КАЖДЫЙ ГОЛОС</div><h1>Добро пожаловать в <span>Министерство Общения</span></h1><p>Сообщество, в котором можно знакомиться, обсуждать идеи, делиться опытом и находить людей с близкими интересами. Начните разговор — остальное создадим вместе.</p><div class="hero-actions"><a class="btn primary" href="forum.html">Перейти к обсуждениям →</a><a class="btn" href="members.html">Познакомиться с участниками</a></div><div class="hero-note"><span></span> Уважение, открытость и живое общение</div></div></section><section class="stats"><div class="stat"><span class="stat-icon">👥</span><div><b>'+db.users.length+'</b><span>Участников</span></div></div><div class="stat"><span class="stat-icon">🗨️</span><div><b>'+db.topics.length+'</b><span>Обсуждений</span></div></div><div class="stat"><span class="stat-icon">✍️</span><div><b>'+replies+'</b><span>Ответов</span></div></div></section><div class="section-head"><div><h2>Разделы сообщества</h2><p>Выберите тему, которая вам интересна.</p></div><a href="forum.html">Все обсуждения →</a></div><section class="grid">'+categories+'</section><div class="section-head"><div><h2>Недавние обсуждения</h2><p>Последние темы от участников сообщества.</p></div><a href="forum.html">Открыть форум →</a></div><section class="panel topic-list">'+(latest.length?latest.map(topicCard).join(''):empty('Пока нет обсуждений','Создайте первую тему сообщества.'))+'</section>');
}
function forum(){
 const requested=new URLSearchParams(location.search).get('category')||'';
 const opts=['<option value="">Все разделы</option>'].concat(CATEGORIES.map(c=>'<option value="'+esc(c.name)+'">'+esc(c.name)+'</option>')).join('');
 shell('<section class="content"><div class="eyebrow">ОБЩЕНИЕ И ИДЕИ</div><h1 class="page-title">Обсуждения</h1><p class="page-lead">Здесь участники задают вопросы, делятся новостями, предлагают идеи и начинают новые разговоры.</p><div class="toolbar"><input class="field" id="search" placeholder="Поиск по заголовку и тексту..." style="max-width:440px"><select class="field" id="categoryFilter" style="max-width:230px">'+opts+'</select>'+(currentUser()?'<a class="btn primary" href="create-topic.html">＋ Новая тема</a>':'<a class="btn primary" href="login.html">Войти, чтобы написать</a>')+'</div><section class="panel topic-list" id="topics"></section></section>');
 $('#categoryFilter').value=CATEGORIES.some(c=>c.name===requested)?requested:'';
 const render=()=>{
  const q=$('#search').value.trim().toLocaleLowerCase('ru'),cat=$('#categoryFilter').value;
  const items=db.topics.slice().sort((a,b)=>b.created-a.created).filter(t=>(String(t.title)+' '+String(t.body)+' '+String(t.author)).toLocaleLowerCase('ru').includes(q)&&(!cat||t.category===cat));
  $('#topics').innerHTML=items.length?items.map(topicCard).join(''):empty('Ничего не найдено','Попробуйте изменить поисковый запрос или выбрать другой раздел.');
 };
 $('#search').addEventListener('input',render);$('#categoryFilter').addEventListener('change',render);render();
}
function topicPage(){
 const id=new URLSearchParams(location.search).get('id'),t=db.topics.find(x=>x.id===id);
 if(!t){shell('<section class="content"><div class="panel">'+empty('Тема не найдена','Возможно, её удалили или ссылка устарела.')+'<div style="text-align:center"><a class="btn primary" href="forum.html">Вернуться к обсуждениям</a></div></div></section>');return}
 if(!Array.isArray(t.replies))t.replies=[];
 const replies=t.replies.length?t.replies.map(r=>'<article class="reply-card"><div class="userline"><span class="avatar">'+letter(r.author)+'</span><div><b>'+esc(r.author)+'</b><div class="topic-meta">'+dateTime(r.created)+'</div></div></div><p>'+esc(r.body)+'</p></article>').join(''):empty('Пока нет ответов','Станьте первым, кто присоединится к обсуждению.');
 shell('<section class="content"><a class="topic-meta" href="forum.html">← Все обсуждения</a><article class="panel" style="margin-top:15px"><div class="eyebrow">ТЕМА СООБЩЕСТВА</div><div style="margin-top:12px">'+categoryBadge(t.category)+'</div><h1 class="page-title">'+esc(t.title)+'</h1><div class="topic-meta">Автор: '+esc(t.author)+' · '+dateTime(t.created)+'</div><p style="margin:22px 0 0;color:#475750;font-size:14px;line-height:1.85;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(t.body)+'</p></article><div class="section-head"><div><h2>Ответы</h2><p>'+t.replies.length+' сообщений в обсуждении</p></div></div><section class="panel">'+replies+'</section><div class="section-head"><h2>Ваш ответ</h2></div>'+(currentUser()?'<form class="panel form" id="replyForm"><label class="label">Сообщение<textarea class="field" name="body" placeholder="Напишите ответ..." required maxlength="5000"></textarea></label><button class="primary">Отправить ответ</button></form>':'<div class="notice">Чтобы ответить, <a href="login.html"><strong>войдите в аккаунт</strong></a> или зарегистрируйтесь.</div>')+'</section>');
 $('#replyForm')?.addEventListener('submit',e=>{e.preventDefault();const body=e.currentTarget.elements.body.value.trim();if(!body)return;t.replies.push({author:currentUser().login,body,created:Date.now()});save();location.reload()});
}
function createTopic(){
 if(!currentUser()){location.href='login.html';return}
 const options=CATEGORIES.map(c=>'<option>'+esc(c.name)+'</option>').join('');
 shell('<section class="content"><a class="topic-meta" href="forum.html">← Вернуться к обсуждениям</a><div class="panel" style="max-width:720px;margin-top:15px"><div class="eyebrow">НОВАЯ ПУБЛИКАЦИЯ</div><h1 class="page-title">Создать тему</h1><p class="page-lead">Сформулируйте заголовок и расскажите участникам, что хотите обсудить.</p><form class="form" id="topicForm" style="margin-top:23px"><label class="label">Заголовок<input class="field" name="title" maxlength="120" placeholder="Кратко обозначьте тему" required></label><label class="label">Раздел<select class="field" name="category">'+options+'</select></label><label class="label">Текст сообщения<textarea class="field" name="body" maxlength="10000" placeholder="Напишите подробнее..." required></textarea></label><button class="primary">Опубликовать тему</button></form></div></section>');
 $('#topicForm').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget,title=f.elements.title.value.trim(),body=f.elements.body.value.trim();if(!title||!body)return;db.topics.push({id:'topic-'+Date.now()+'-'+Math.floor(Math.random()*10000),title,body,category:f.elements.category.value,author:currentUser().login,created:Date.now(),replies:[]});save();location.href='forum.html'});
}
function members(){
 const order={owner:0,admin:1,mod:2,vip:3,user:4};
 const list=db.users.slice().sort((a,b)=>(order[a.role]??9)-(order[b.role]??9)).map(u=>'<article class="topic-row"><div class="userline"><span class="avatar">'+letter(u.login)+'</span><div><b>'+esc(u.login)+'</b><div style="margin-top:6px">'+badge(u.role)+'</div></div></div><span class="topic-meta">С нами с '+date(u.joined)+'</span></article>').join('');
 shell('<section class="content"><div class="eyebrow">ЛЮДИ СООБЩЕСТВА</div><h1 class="page-title">Участники</h1><p class="page-lead">Познакомьтесь с людьми, которые участвуют в жизни Министерства Общения.</p><section class="panel topic-list" style="margin-top:22px">'+(list||empty('Список пока пуст','Зарегистрируйтесь, чтобы стать первым участником.'))+'</section></section>');
}
function login(){
 let mode='in';
 shell('<section class="content"><div class="panel auth-card"><div class="eyebrow">РАДЫ ВАС ВИДЕТЬ</div><h1 class="page-title">Ваш аккаунт</h1><p class="page-lead">Войдите, чтобы участвовать в обсуждениях, или создайте новый аккаунт.</p><div class="auth-tabs"><button type="button" id="loginTab" class="primary">Вход</button><button type="button" id="registerTab">Регистрация</button></div><form class="form" id="authForm"><label class="label">Логин<input class="field" name="login" required minlength="3" maxlength="24" autocomplete="username" placeholder="Ваш логин"></label><label class="label">Пароль<input class="field" type="password" name="password" required minlength="4" autocomplete="current-password" placeholder="Ваш пароль"></label><button class="primary" id="authSubmit">Войти</button><div id="authError" class="danger" role="alert"></div></form><div class="notice warning">Демонстрационная версия: аккаунты и пароли хранятся в памяти браузера и не защищены сервером. Не используйте здесь пароль от других сайтов.</div></div></section>');
 const setMode=m=>{mode=m;$('#loginTab').classList.toggle('primary',m==='in');$('#registerTab').classList.toggle('primary',m==='up');$('#authSubmit').textContent=m==='in'?'Войти':'Создать аккаунт';$('#authError').textContent=''};
 $('#loginTab').addEventListener('click',()=>setMode('in'));$('#registerTab').addEventListener('click',()=>setMode('up'));
 $('#authForm').addEventListener('submit',e=>{
  e.preventDefault();const f=e.currentTarget,login=f.elements.login.value.trim(),password=f.elements.password.value;
  let account=db.users.find(u=>u.login.toLocaleLowerCase('ru')===login.toLocaleLowerCase('ru'));
  if(mode==='in'){if(!account||account.password!==password){$('#authError').textContent='Не удалось войти. Проверьте логин и пароль.';return}}
  else{if(account){$('#authError').textContent='Этот логин уже занят. Выберите другой.';return}account={id:'user-'+Date.now(),login,password,role:'user',joined:Date.now()};db.users.push(account)}
  db.current=account.id;save();location.href='index.html';
 });
}
function userRow(u){
 const roles=[['user','Участник'],['vip','VIP-участник'],['mod','Модератор'],['admin','Администратор']];
 return '<tr><td><b>'+esc(u.login)+'</b></td><td>'+badge(u.role)+'</td><td>'+(u.role==='owner'?'<span class="topic-meta">Защищённая роль</span>':'<select class="field" data-user="'+esc(u.id)+'">'+roles.map(r=>'<option value="'+r[0]+'" '+(u.role===r[0]?'selected':'')+'>'+r[1]+'</option>').join('')+'</select>')+'</td></tr>';
}
function owner(){
 if(currentUser()?.role!=='owner'){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Эта панель доступна только основателю сообщества.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 shell('<section class="content"><div class="eyebrow">УПРАВЛЕНИЕ СООБЩЕСТВОМ</div><h1 class="page-title">Панель основателя</h1><p class="page-lead">Управляйте ролями участников и распределяйте обязанности.</p><div class="stats"><div class="stat"><span class="stat-icon">👥</span><div><b>'+db.users.length+'</b><span>Всего аккаунтов</span></div></div><div class="stat"><span class="stat-icon">🛡️</span><div><b>'+db.users.filter(u=>u.role==='admin').length+'</b><span>Администраторов</span></div></div><div class="stat"><span class="stat-icon">✦</span><div><b>'+db.users.filter(u=>u.role==='mod').length+'</b><span>Модераторов</span></div></div></div><div class="notice warning">Важно: это статический прототип. Роли и данные хранятся в браузере и могут быть изменены через инструменты разработчика. Для настоящего публичного форума понадобится серверная авторизация и база данных.</div><section class="panel"><div class="toolbar"><input class="field" id="memberSearch" placeholder="Найти участника..." style="max-width:360px"></div><div class="table-wrap"><table class="table"><thead><tr><th>Участник</th><th>Текущая роль</th><th>Назначить роль</th></tr></thead><tbody id="userRows">'+db.users.map(userRow).join('')+'</tbody></table></div></section></section>');
 const draw=()=>{const q=$('#memberSearch').value.toLocaleLowerCase('ru');$('#userRows').innerHTML=db.users.filter(u=>u.login.toLocaleLowerCase('ru').includes(q)).map(userRow).join('')};
 $('#memberSearch').addEventListener('input',draw);
 $('#userRows').addEventListener('change',e=>{if(!e.target.matches('select[data-user]'))return;const u=db.users.find(x=>x.id===e.target.dataset.user);if(!u||u.role==='owner'){draw();return}u.role=e.target.value;save();draw()});
}
function admin(){
 if(!isStaff()){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Для просмотра панели нужны права модератора, администратора или основателя.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 const topics=db.topics.slice().sort((a,b)=>b.created-a.created);
 shell('<section class="content"><div class="eyebrow">КОМАНДА СООБЩЕСТВА</div><h1 class="page-title">Администрирование</h1><p class="page-lead">Следите за обсуждениями и поддерживайте порядок на форуме.</p><section class="panel topic-list" style="margin-top:22px" id="moderationList">'+(topics.length?topics.map(t=>'<article class="topic-row"><div><h3><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a></h3><div class="topic-meta">'+esc(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div><button class="danger" type="button" data-delete="'+esc(t.id)+'">Удалить</button></article>').join(''):empty('Пока нечего модерировать','Новые темы появятся здесь.'))+'</section><div class="section-head"><h2>Опубликовать объявление</h2></div><form class="panel form" id="staffForm"><label class="label">Заголовок<input class="field" name="title" maxlength="120" required></label><label class="label">Раздел<select class="field" name="category">'+CATEGORIES.map(c=>'<option>'+esc(c.name)+'</option>').join('')+'</select></label><label class="label">Текст<textarea class="field" name="body" maxlength="10000" required></textarea></label><button class="primary">Опубликовать</button></form></section>');
 $('#moderationList').addEventListener('click',e=>{const b=e.target.closest('[data-delete]');if(!b)return;if(!confirm('Удалить эту тему и все ответы?'))return;const i=db.topics.findIndex(t=>t.id===b.dataset.delete);if(i>=0)db.topics.splice(i,1);save();admin()});
 $('#staffForm').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;db.topics.push({id:'staff-'+Date.now(),title:f.elements.title.value.trim(),category:f.elements.category.value,body:f.elements.body.value.trim(),author:currentUser().login,created:Date.now(),replies:[]});save();location.href='forum.html'});
}
const page=location.pathname.split('/').pop()||'index.html';
if(page==='forum.html')forum();else if(page==='topic.html')topicPage();else if(page==='members.html')members();else if(page==='login.html')login();else if(page==='create-topic.html')createTopic();else if(page==='owner.html')owner();else if(page==='admin.html')admin();else home();
})();