(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='bd_forum_v1';
const ROLE_DEFINITIONS=[
 ['owner','Основатель'],['proprietor','Владелец'],['deputy_founder','Зам.Основателя'],
 ['chief_admin','Г.А'],['deputy_chief_admin','ЗГА'],['curator','Куратор'],
 ['senior_admin','Ст.Администратор'],['admin','Администратор'],['junior_admin','Мл.Администратор'],
 ['senior_moderator','Ст.Модератор'],['moderator','Модератор'],['junior_moderator','Мл.Модератор'],
 ['senior_supervisor','Старший Следящий'],['supervisor','Следящий'],['junior_supervisor','Мл.Следящий'],['user','Участник']
];
const ROLE_NAMES=Object.fromEntries(ROLE_DEFINITIONS);
const ROLE_LEVEL=Object.fromEntries(ROLE_DEFINITIONS.map(([role],i)=>[role,ROLE_DEFINITIONS.length-i-1]));
const ICON_PATHS={
 pin:'<path d="M12 17v5"/><path d="M5 4.5 19.5 19"/><path d="m8 3 13 13-4 4L4 7z"/>',
 lock:'<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' ,
 chat:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
 spark:'<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
 art:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="m16 3 5 5"/><path d="m8 16 2.5-.5L21 5a2.1 2.1 0 0 0-3-3L7.5 12.5 7 15z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
 people:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 messages:'<path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h6"/>',
 reply:'<path d="m9 17-5-5 5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
 shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
 star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="m18 6-12 12M6 6l12 12"/>',
 arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
 back:'<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'
};
function svgIcon(name){return '<svg class="icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON_PATHS[name]||ICON_PATHS.chat)+'</svg>';}

function loadDB(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY));
  if(saved&&Array.isArray(saved.users)&&Array.isArray(saved.topics)){
   if(!Array.isArray(saved.categories))saved.categories=[];
   saved.topics.forEach(t=>{if(!Array.isArray(t.replies))t.replies=[];if(typeof t.locked!=='boolean')t.locked=false;if(t.replyMinRole==='mod')t.replyMinRole='moderator';if(!['global',...ROLE_DEFINITIONS.map(r=>r[0])].includes(t.replyMinRole))t.replyMinRole='global'});
   saved.users.forEach(u=>{if(u.role==='vip')u.role='user';if(u.role==='mod')u.role='moderator';if(!ROLE_NAMES[u.role])u.role='user'});
   if(saved.replyMinRole==='mod')saved.replyMinRole='moderator';
   if(!ROLE_NAMES[saved.replyMinRole])saved.replyMinRole='user';
   return saved;
  }
 }catch(e){}
 return {users:[{id:'owner',login:'owner',password:'own123',role:'owner',joined:Date.now()},{id:'admin',login:'Admin',password:'admin123',role:'admin',joined:Date.now()}],categories:[],topics:[],current:null,replyMinRole:'user'};
}
const db=loadDB();
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){alert('Не удалось сохранить данные в браузере. Возможно, хранилище переполнено.');return false}}
save();
const LOGIN_LIMIT_KEY='bd_forum_login_limits_v1';
const LOGIN_MAX_ATTEMPTS=3;
const LOGIN_WINDOW_MS=15*60*1000;
function readLoginLimits(){
 try{
  const value=JSON.parse(localStorage.getItem(LOGIN_LIMIT_KEY)||'{}');
  return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 }catch(e){return {}}
}
function getLoginAttemptState(login){
 const key=String(login??'').trim().toLocaleLowerCase('ru');
 if(!key)return {count:0,lockedUntil:0};
 const limits=readLoginLimits(),item=limits[key];
 if(!item||typeof item!=='object')return {count:0,lockedUntil:0};
 const now=Date.now(),lockedUntil=Number(item.lockedUntil)||0,windowStartedAt=Number(item.windowStartedAt)||0;
 if((lockedUntil&&lockedUntil<=now)||(!lockedUntil&&(!windowStartedAt||now-windowStartedAt>=LOGIN_WINDOW_MS))){
  delete limits[key];
  try{localStorage.setItem(LOGIN_LIMIT_KEY,JSON.stringify(limits))}catch(e){}
  return {count:0,lockedUntil:0};
 }
 return {count:Math.max(0,Number(item.count)||0),lockedUntil};
}
function recordLoginFailure(login){
 const key=String(login??'').trim().toLocaleLowerCase('ru');
 const now=Date.now(),limits=readLoginLimits(),state=getLoginAttemptState(login);
 const windowStartedAt=state.count?Number(limits[key]?.windowStartedAt)||now:now;
 const count=state.count+1,lockedUntil=count>=LOGIN_MAX_ATTEMPTS?now+LOGIN_WINDOW_MS:0;
 limits[key]={count,windowStartedAt,lockedUntil};
 try{localStorage.setItem(LOGIN_LIMIT_KEY,JSON.stringify(limits))}catch(e){}
 return {count,lockedUntil};
}
function clearLoginFailures(login){
 const key=String(login??'').trim().toLocaleLowerCase('ru');
 if(!key)return;
 const limits=readLoginLimits();
 delete limits[key];
 try{localStorage.setItem(LOGIN_LIMIT_KEY,JSON.stringify(limits))}catch(e){}
}
function loginLockText(lockedUntil){
 const minutes=Math.max(1,Math.ceil((lockedUntil-Date.now())/60000));
 return 'Слишком много неверных попыток. Вход для этого логина временно заблокирован. Повторите через '+minutes+' мин.';
}
function currentUser(){return db.users.find(u=>u.id===db.current)||null}
function roleAtLeast(role,minimum){return (ROLE_LEVEL[role]??-1)>=(ROLE_LEVEL[minimum]??99)}
function isStaff(){return roleAtLeast(currentUser()?.role,'moderator')}
function canCreateTopics(){return roleAtLeast(currentUser()?.role,'moderator')}
function canDeleteTopic(){return roleAtLeast(currentUser()?.role,'admin')}
function canDeleteSection(){return currentUser()?.role==='owner'}
function canManageTopicLock(){return roleAtLeast(currentUser()?.role,'admin')}
function effectiveReplyRole(topic){return topic?.replyMinRole&&topic.replyMinRole!=='global'&&ROLE_LEVEL[topic.replyMinRole]!==undefined?topic.replyMinRole:(db.replyMinRole||'user')}
function canReply(topic){const u=currentUser();return !!u&&(ROLE_LEVEL[u.role]??-1)>=(ROLE_LEVEL[effectiveReplyRole(topic)]??0)}
function replyRoleName(role){return ROLE_NAMES[role]||'Участник'}
function roleSelectOptions(value,includeFounder=true){return ROLE_DEFINITIONS.filter(([role])=>includeFounder||role!=='owner').map(([role,label])=>'<option value="'+role+'" '+(value===role?'selected':'')+'>'+label+'</option>').join('')}
function replyRuleOptions(value){return '<option value="global" '+(value==='global'?'selected':'')+'>Общие настройки форума</option>'+roleSelectOptions(value,true)}
function replyRuleDescription(topic){const role=effectiveReplyRole(topic);return topic.replyMinRole==='global'?'Используется общее правило: '+replyRoleName(role)+' и выше.':'Для этой темы: '+replyRoleName(role)+' и выше.'}
function toggleTopicLock(topic){
 if(!topic||!canManageTopicLock())return false;
 topic.locked=!topic.locked;
 save();
 return true;
}
function removeTopic(id){
 if(!canDeleteTopic())return false;
 const index=db.topics.findIndex(topic=>topic.id===id);
 if(index<0)return false;
 db.topics.splice(index,1);
 save();
 return true;
}
function date(v){const d=new Date(v);return Number.isNaN(d.getTime())?'дата неизвестна':d.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})}
function dateTime(v){const d=new Date(v);return Number.isNaN(d.getTime())?'':d.toLocaleString('ru-RU')}
function badge(role){return '<span class="pill role-'+esc(role)+'">'+esc(ROLE_NAMES[role]||'Участник')+'</span>'}
function categoryBadge(name){return name?'<span class="pill">'+esc(name)+'</span>':''}
function sectionUrl(category){return 'forum.html?category='+encodeURIComponent(category.id)}


function sectionCards(){
 return db.categories.map(category=>{
  const count=db.topics.filter(topic=>!topic.locked&&topic.category===category.name).length;
  return '<div class="section-item"><a class="card category" href="'+sectionUrl(category)+'"><div class="category-copy"><h3>'+esc(category.name)+'</h3><p>'+esc(category.description||'')+'</p><span class="category-count">'+count+' тем</span></div><span class="category-open">Открыть</span></a>'+(canDeleteSection()?'<button class="danger section-delete" type="button" data-delete-section="'+esc(category.id)+'">Удалить раздел</button>':'')+'</div>';
 }).join('');
}
function sectionForm(){
 if(currentUser()?.role!=='owner')return '';
 return '<section class="panel" style="margin-top:22px"><div class="section-head" style="margin-top:0"><div><h2>Создать раздел</h2><p>Добавьте раздел с названием, которое выберете сами.</p></div></div><form class="form" id="sectionForm"><label class="label">Название раздела<input class="field" name="name" maxlength="60" placeholder="Введите своё название" required></label><label class="label">Описание <span class="topic-meta">Необязательно</span><textarea class="field" name="description" maxlength="240" rows="3" placeholder="Краткое описание раздела"></textarea></label><div id="sectionError" class="danger" role="alert"></div><button class="primary" type="submit">Добавить раздел</button></form></section>';
}

function bindSectionForm(render){
 $('#sectionForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  if(currentUser()?.role!=='owner')return;
  const form=e.currentTarget,name=form.elements.name.value.trim(),description=form.elements.description.value.trim();
  const error=$('#sectionError');
  if(!name){error.textContent='Введите название раздела.';return}
  if(name.toLocaleLowerCase('ru')==='на рассмотрении'){error.textContent='Это системный раздел для заблокированных тем.';return}
  if(db.categories.some(category=>category.name.toLocaleLowerCase('ru')===name.toLocaleLowerCase('ru'))){error.textContent='Раздел с таким названием уже существует.';return}
  db.categories.push({id:'section-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,description,icon:'folder'});
  save();render();
 });
 document.querySelectorAll('[data-delete-section]').forEach(button=>{
  button.addEventListener('click',()=>{
   if(!canDeleteSection())return;
   const category=db.categories.find(item=>item.id===button.dataset.deleteSection);
   if(!category)return;
   const count=db.topics.filter(topic=>topic.category===category.name).length;
   if(!confirm('Удалить раздел «'+category.name+'»'+(count?' и все '+count+' тем(ы) в нём':'')+'?'))return;
   db.categories=db.categories.filter(item=>item.id!==category.id);
   db.topics=db.topics.filter(topic=>topic.category!==category.name);
   save();render();
  });
 });
}
function letter(name){return esc(String(name||'?').trim().charAt(0).toUpperCase()||'?')}
function topicUrl(t){return 'topic.html?id='+encodeURIComponent(t.id)}
function profileUrl(user){return 'profile.html?id='+encodeURIComponent(user.id)}
function userByLogin(login){return db.users.find(user=>user.login===login)||null}
function profileName(login){const user=userByLogin(login);return user?'<a class="profile-link" href="'+profileUrl(user)+'">'+esc(login)+'</a>':esc(login)}
function profileAvatar(user,size=''){return '<a class="profile-avatar-link" href="'+profileUrl(user)+'" aria-label="Открыть профиль '+esc(user.login)+'"><span class="avatar '+size+'">'+letter(user.login)+'</span></a>'}

function topicCard(t){
 const lockedMark=t.locked?'<span class="locked-mark" title="Тема заблокирована" aria-label="Тема заблокирована">'+svgIcon('lock')+'</span>':'';
 return '<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a>'+lockedMark+'</h3><div class="topic-meta">'+categoryBadge(t.category)+' &nbsp; '+profileName(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div></div><a class="topic-open" href="'+topicUrl(t)+'">Открыть</a></article>';
}
function empty(title,description){return '<div class="empty-state"><strong>'+esc(title)+'</strong>'+esc(description)+'</div>'}
function shell(content){
 const u=currentUser(),page=location.pathname.split('/').pop()||'index.html';
 const items=[['index.html','Разделы']];
 items.push(['members.html','Участники']);
 if(u)items.push([profileUrl(u),'Мой профиль','profile.html'],['account.html','Настройки аккаунта']);
 if(u?.role==='owner')items.push(['owner.html','Панель основателя']);
 else if(isStaff())items.push(['admin.html','Администрирование']);
 const links=items.map(x=>'<a href="'+x[0]+'" class="'+(page===(x[2]||x[0])?'active':'')+'">'+x[1]+'</a>').join('');
 document.body.innerHTML='<header class="top"><div class="wrap nav"><button class="mobile-menu" id="menu" type="button" aria-label="Открыть меню" aria-controls="mainNav" aria-expanded="false">'+svgIcon('menu')+'</button><a class="brand" href="index.html"><span class="logo">МО</span><span class="brand-copy"><strong>МИНИСТЕРСТВО ОБЩЕНИЯ</strong><small>Сообщество людей и идей</small></span></a><nav class="links" id="mainNav" aria-label="Главная навигация">'+links+'</nav><div class="actions">'+(u?'<a class="muted profile-link" style="font-size:12px" href="'+profileUrl(u)+'">'+esc(u.login)+'</a><button class="btn" id="logout" type="button">Выйти</button>':'<a class="btn primary" href="login.html">Войти</a>')+'</div></div><div class="nav-backdrop" id="navBackdrop" aria-hidden="true"></div></header><main class="wrap">'+content+'</main><footer class="footer"><div class="wrap footer-inner"><strong>Министерство Общения</strong><span>Пространство для общения, идей и взаимной поддержки.</span></div></footer>';
 $('#logout')?.addEventListener('click',()=>{db.current=null;save();location.href='index.html'});
 const menu=$('#menu'),nav=$('#mainNav'),backdrop=$('#navBackdrop');
 const closeMenu=()=>{nav?.classList.remove('show');backdrop?.classList.remove('show');backdrop?.setAttribute('aria-hidden','true');menu?.setAttribute('aria-expanded','false');if(menu)menu.innerHTML=svgIcon('menu');document.body.classList.remove('menu-open')};
 menu?.addEventListener('click',()=>{const open=!nav.classList.contains('show');if(open){nav.classList.add('show');backdrop.classList.add('show');backdrop.setAttribute('aria-hidden','false');menu.setAttribute('aria-expanded','true');menu.innerHTML=svgIcon('close');document.body.classList.add('menu-open')}else closeMenu()});
 backdrop?.addEventListener('click',closeMenu);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
}
function home(){
 const visibleTopics=db.topics.filter(topic=>db.categories.some(category=>category.name===topic.category));
 const replies=visibleTopics.reduce((total,topic)=>total+(topic.replies||[]).length,0);
 const cards=sectionCards();
 shell('<section class="hero"><div class="hero-inner"><div class="eyebrow">МЕСТО, ГДЕ ВАЖЕН КАЖДЫЙ ГОЛОС</div><h1>Добро пожаловать в <span>Министерство Общения</span></h1><p>Выберите созданный вами раздел, чтобы читать темы и участвовать в обсуждениях. Темы публикуются только внутри выбранного раздела.</p><div class="hero-note"><span></span> Уважение, открытость и живое общение</div></div></section><section class="stats"><div class="stat"><span class="stat-icon">'+svgIcon('people')+'</span><div><b>'+db.users.length+'</b><span>Участников</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('messages')+'</span><div><b>'+visibleTopics.length+'</b><span>Тем</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('reply')+'</span><div><b>'+replies+'</b><span>Ответов</span></div></div></section><div class="section-head" id="sections"><div><h2>Разделы форума</h2><p>Здесь появятся только разделы, которые вы создадите.</p></div></div><section class="grid">'+(cards||empty('Разделов пока нет','Основатель сообщества может создать их самостоятельно.'))+'</section>'+sectionForm()+'</section>');
 bindSectionForm(home);
}


function forum(){
 const requested=new URLSearchParams(location.search).get('category')||'';
 const selected=db.categories.find(category=>category.id===requested||category.name===requested);
 if(!selected){
  const cards=sectionCards();
  shell('<section class="content"><div class="eyebrow">СТРУКТУРА СООБЩЕСТВА</div><h1 class="page-title">Разделы форума</h1><p class="page-lead">Здесь отображаются только разделы, созданные основателем сообщества.</p><section class="grid sections-grid" style="margin-top:24px">'+(cards||empty('Разделов пока нет','Основатель может создать первый раздел на главной странице.'))+'</section>'+sectionForm()+'</section>');
  bindSectionForm(forum);
  return;
 }
 const canCreate=canCreateTopics();
 const topics=db.topics.filter(topic=>!topic.locked&&topic.category===selected.name).sort((a,b)=>b.created-a.created);
 const reviewTopics=db.topics.filter(topic=>topic.locked&&topic.category===selected.name).sort((a,b)=>b.created-a.created);
 const createUrl='create-topic.html?category='+encodeURIComponent(selected.id);
 const renderTopics=list=>list.length?list.map(topicCard).join(''):'';
 shell('<section class="content"><a class="topic-meta section-back" href="forum.html">'+svgIcon('back')+' Все разделы</a><div class="section-head section-title"><div><div class="eyebrow">РАЗДЕЛ ФОРУМА</div><h1 class="page-title">'+esc(selected.name)+'</h1><p class="page-lead">'+esc(selected.description||'')+'</p></div></div><div class="toolbar section-toolbar"><input class="field" id="search" placeholder="Поиск тем в этом разделе...">'+(canCreate?'<a class="btn primary" href="'+createUrl+'">Создать тему</a>':'')+'</div>'+(!currentUser()?'<div class="notice">Войдите в аккаунт, чтобы участвовать в обсуждениях.</div>':'')+'<section class="panel topic-list" id="topics">'+(topics.length?renderTopics(topics):empty('В этом разделе пока нет тем','Темы появятся здесь после публикации участниками.'))+'</section><div class="section-head review-section-head"><div><h2>На рассмотрении</h2><p>Заблокированные темы этого раздела</p></div><span class="pill">'+reviewTopics.length+'</span></div><section class="panel topic-list review-topic-list" id="reviewTopics">'+(reviewTopics.length?renderTopics(reviewTopics):empty('Нет тем на рассмотрении','В этом разделе пока нет заблокированных тем.'))+'</section></section>');
 $('#search').addEventListener('input',e=>{
  const query=e.target.value.trim().toLocaleLowerCase('ru');
  const matches=list=>list.filter(topic=>(String(topic.title)+' '+String(topic.body)+' '+String(topic.author)).toLocaleLowerCase('ru').includes(query));
  const activeMatches=matches(topics),lockedMatches=matches(reviewTopics);
  $('#topics').innerHTML=activeMatches.length?renderTopics(activeMatches):empty('Темы не найдены','Попробуйте изменить поисковый запрос.');
  $('#reviewTopics').innerHTML=lockedMatches.length?renderTopics(lockedMatches):empty('Темы не найдены','Попробуйте изменить поисковый запрос.');
 });
}

function topicPage(){
 const id=new URLSearchParams(location.search).get('id'),topic=db.topics.find(item=>item.id===id);
 if(!topic){shell('<section class="content"><div class="panel">'+empty('Тема не найдена','Возможно, её удалили или ссылка устарела.')+'<div style="text-align:center"><a class="btn primary" href="forum.html">К разделам</a></div></div></section>');return}
 if(!Array.isArray(topic.replies))topic.replies=[];
 const category=db.categories.find(item=>item.name===topic.category);
 const backUrl=category?sectionUrl(category):'forum.html';
 const backLabel=category?category.name:'Все разделы';
 const replies=topic.replies.length?topic.replies.map(reply=>{const author=userByLogin(reply.author);return '<article class="reply-card"><div class="userline">'+(author?profileAvatar(author):'<span class="avatar">'+letter(reply.author)+'</span>')+'<div><b>'+profileName(reply.author)+'</b><div class="topic-meta">'+dateTime(reply.created)+'</div></div></div><p>'+esc(reply.body)+'</p></article>'}).join(''):empty('Пока нет ответов','Станьте первым, кто присоединится к обсуждению.');
 const lockButton=canManageTopicLock()?'<button class="btn" type="button" id="toggleTopicLock">'+(topic.locked?'Разблокировать тему':'Заблокировать тему')+'</button>':'';
 const deleteButton=canDeleteTopic()?'<button class="danger" type="button" id="deleteTopic">Удалить тему</button>':'';
 const replyRule=canCreateTopics()?'<section class="panel reply-settings"><h2>Настройки ответов</h2><p class="page-lead">Выберите, с какой роли можно отвечать именно в этой теме.</p><label class="label" for="topicReplyMinRole">Минимальная роль для ответа</label><select class="field" id="topicReplyMinRole">'+replyRuleOptions(topic.replyMinRole||'global')+'</select><div id="topicReplySettingStatus" class="topic-meta" aria-live="polite">'+esc(replyRuleDescription(topic))+'</div></section>':'';
 let replyArea='';
 if(topic.locked)replyArea='<div class="notice warning">Тема заблокирована. Оставлять новые ответы нельзя. Разблокировать тему могут основатель и администратор.</div>';
 else if(!currentUser())replyArea='<div class="notice">Чтобы ответить, <a href="login.html"><strong>войдите в аккаунт</strong></a>.</div>';
 else if(!canReply(topic))replyArea='<div class="notice warning">Ответы разрешены начиная с роли: '+esc(replyRoleName(effectiveReplyRole(topic)))+' и выше.</div>';
 else replyArea='<form class="panel form" id="replyForm"><label class="label">Сообщение<textarea class="field" name="body" placeholder="Напишите ответ..." required maxlength="5000"></textarea></label><button class="primary">Отправить ответ</button></form>';
 shell('<section class="content"><a class="topic-meta section-back" href="'+backUrl+'">'+svgIcon('back')+' '+esc(backLabel)+'</a><article class="panel topic-detail" style="margin-top:15px"><div class="eyebrow">ТЕМА РАЗДЕЛА</div><div class="topic-heading-line"><h1 class="page-title">'+esc(topic.title)+'</h1>'+(topic.locked?'<span class="locked-mark large" title="Тема заблокирована" aria-label="Тема заблокирована">'+svgIcon('lock')+'</span>':'')+'</div><div class="topic-meta">Автор: '+profileName(topic.author)+' · '+dateTime(topic.created)+'</div><p class="topic-body">'+esc(topic.body)+'</p>'+(lockButton||deleteButton?'<div class="topic-actions">'+lockButton+deleteButton+'</div>':'')+'</article>'+replyRule+'<div class="section-head"><div><h2>Ответы</h2><p>'+topic.replies.length+' сообщений в обсуждении</p></div></div><section class="panel">'+replies+'</section><div class="section-head"><h2>Ваш ответ</h2></div>'+replyArea+'</section>');
 $('#topicReplyMinRole')?.addEventListener('change',e=>{if(!canCreateTopics())return;topic.replyMinRole=['global',...ROLE_DEFINITIONS.map(r=>r[0])].includes(e.target.value)?e.target.value:'global';save();location.reload()});
 $('#toggleTopicLock')?.addEventListener('click',()=>{if(!canManageTopicLock())return;if(!toggleTopicLock(topic))return;location.reload()});
 $('#deleteTopic')?.addEventListener('click',()=>{if(!canDeleteTopic())return;if(!confirm('Удалить тему и все ответы?'))return;if(removeTopic(topic.id))location.href=category?sectionUrl(category):'forum.html'});
 $('#replyForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  if(topic.locked||!canReply(topic)){alert('У вас нет права оставлять ответы в этой теме.');location.reload();return}
  const body=e.currentTarget.elements.body.value.trim();
  if(!body)return;
  topic.replies.push({author:currentUser().login,body,created:Date.now()});
  save();location.reload();
 });
}
function createTopic(){
 const requested=new URLSearchParams(location.search).get('category')||'';
 const selected=db.categories.find(category=>category.id===requested||category.name===requested);
 if(!currentUser()){location.href='login.html';return}
 if(!canCreateTopics()){
  shell('<section class="content"><div class="panel">'+empty('Недостаточно прав','Создавать темы могут только основатель, администраторы и модераторы.')+'<div style="text-align:center"><a class="btn" href="'+(selected?sectionUrl(selected):'forum.html')+'">Вернуться</a></div></div></section>');
  return;
 }
 if(!selected){
  shell('<section class="content"><div class="panel">'+empty('Сначала выберите раздел','Создать тему можно только внутри уже существующего раздела.')+'<div style="text-align:center"><a class="btn primary" href="forum.html">К разделам</a></div></div></section>');
  return;
 }
 shell('<section class="content"><a class="topic-meta section-back" href="'+sectionUrl(selected)+'">'+svgIcon('back')+' '+esc(selected.name)+'</a><div class="panel" style="max-width:720px;margin-top:15px"><div class="eyebrow">НОВАЯ ПУБЛИКАЦИЯ</div><h1 class="page-title">Создать тему</h1><p class="page-lead">Тема будет опубликована только в выбранном разделе.</p><div class="selected-category"><div><span class="selected-label">Раздел публикации</span><strong>'+esc(selected.name)+'</strong></div></div><form class="form" id="topicForm" style="margin-top:23px"><label class="label">Заголовок<input class="field" name="title" maxlength="120" placeholder="Кратко обозначьте тему" required></label><label class="label">Текст сообщения<textarea class="field" name="body" maxlength="10000" placeholder="Напишите подробнее..." required></textarea></label><label class="label">Кто может оставлять ответы<select class="field" name="replyMinRole">'+replyRoleOptions('global')+'</select><span class="topic-meta">Это правило будет действовать только для созданной темы. Его можно изменить позже.</span></label><button class="primary">Опубликовать в разделе</button></form></div></section>');
 $('#topicForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(!currentUser()){location.replace('login.html');return}
  if(!canCreateTopics()){location.replace(sectionUrl(selected));return}
  const form=e.currentTarget,title=form.elements.title.value.trim(),body=form.elements.body.value.trim();
  if(!title||!body)return;
  db.topics.push({id:'topic-'+Date.now()+'-'+Math.floor(Math.random()*10000),title,body,category:selected.name,author:currentUser().login,created:Date.now(),replyMinRole:form.elements.replyMinRole.value||'global',replies:[]});
  save();
  location.href=sectionUrl(selected);
 });
}
function members(){
 const list=db.users.slice().sort((a,b)=>(ROLE_LEVEL[b.role]??-1)-(ROLE_LEVEL[a.role]??-1)).map(u=>'<article class="topic-row"><div class="userline">'+profileAvatar(u)+'<div><b><a class="profile-link" href="'+profileUrl(u)+'">'+esc(u.login)+'</a></b><div style="margin-top:6px">'+badge(u.role)+'</div></div></div><span class="topic-meta">С нами с '+date(u.joined)+'</span></article>').join('');
 shell('<section class="content"><div class="eyebrow">ЛЮДИ СООБЩЕСТВА</div><h1 class="page-title">Участники</h1><p class="page-lead">Познакомьтесь с людьми, которые участвуют в жизни Министерства Общения.</p><section class="panel topic-list" style="margin-top:22px">'+(list||empty('Список пока пуст','Зарегистрируйтесь, чтобы стать первым участником.'))+'</section></section>');
}
function profile(){
 const id=new URLSearchParams(location.search).get('id');
 const user=db.users.find(item=>item.id===id);
 if(!user){shell('<section class="content"><div class="panel">'+empty('Профиль не найден','Возможно, аккаунт был удалён или ссылка устарела.')+'<div style="text-align:center"><a class="btn primary" href="members.html">К участникам</a></div></div></section>');return}
 const ownTopics=db.topics.filter(topic=>topic.author===user.login).sort((a,b)=>b.created-a.created);
 const ownReplies=db.topics.flatMap(topic=>(topic.replies||[]).filter(reply=>reply.author===user.login).map(reply=>({topic,reply}))).sort((a,b)=>b.reply.created-a.reply.created);
 const recentReplies=ownReplies.slice(0,5).map(({topic,reply})=>'<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(topic)+'">'+esc(topic.title)+'</a></h3><p class="topic-meta">'+dateTime(reply.created)+'</p><p class="profile-reply-preview">'+esc(reply.body)+'</p></div></div></article>').join('');
 const ownTopicCards=ownTopics.map(topicCard).join('');
 const settingsLink=currentUser()?.id===user.id?'<a class="btn" href="account.html">Настройки аккаунта</a>':'';
 shell('<section class="content"><a class="topic-meta section-back" href="members.html">'+svgIcon('back')+' Все участники</a><section class="panel profile-header"><div class="profile-identity">'+profileAvatar(user,'avatar-large')+'<div class="profile-title"><h1 class="page-title">'+esc(user.login)+'</h1>'+badge(user.role)+'<p class="topic-meta">На форуме с '+date(user.joined)+'</p></div></div>'+settingsLink+'</section><div class="stats profile-stats"><div class="stat"><div><b>'+ownTopics.length+'</b><span>Создано тем</span></div></div><div class="stat"><div><b>'+ownReplies.length+'</b><span>Ответов</span></div></div><div class="stat"><div><b>'+date(user.joined)+'</b><span>Дата регистрации</span></div></div></div><div class="section-head"><div><h2>Темы пользователя</h2><p>Публикации, созданные этим участником.</p></div></div><section class="panel topic-list">'+(ownTopicCards||empty('Тем пока нет','Пользователь ещё не создавал темы.'))+'</section><div class="section-head"><div><h2>Последние ответы</h2><p>Недавняя активность в обсуждениях.</p></div></div><section class="panel topic-list">'+(recentReplies||empty('Ответов пока нет','Пользователь ещё не оставлял ответы.'))+'</section></section>');
}
function account(){
 const u=currentUser();
 if(!u){location.href='login.html';return}
 const controls=u.role==='owner'?'<div class="notice warning">Аккаунт основателя защищён. Его нельзя удалить через настройки форума.</div>':'<section class="panel reply-settings"><h2>Удалить аккаунт</h2><p class="page-lead">Удаление необратимо. Твои темы и ответы останутся на форуме, но имя автора будет заменено на «Удалённый пользователь».</p><form class="form" id="deleteAccountForm"><label class="label">Подтверди пароль<input class="field" type="password" name="password" required autocomplete="current-password"></label><div id="deleteAccountError" class="danger" role="alert"></div><button class="danger" type="submit">Удалить мой аккаунт</button></form></section>';
 shell('<section class="content"><div class="eyebrow">НАСТРОЙКИ ПРОФИЛЯ</div><h1 class="page-title">Мой аккаунт</h1><section class="panel"><div class="userline"><span class="avatar">'+letter(u.login)+'</span><div><b>'+esc(u.login)+'</b><div style="margin-top:7px">'+badge(u.role)+'</div></div></div></section>'+controls+'</section>');
 $('#deleteAccountForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.currentTarget,error=$('#deleteAccountError');
  if(form.elements.password.value!==u.password){error.textContent='Неверный пароль. Аккаунт не удалён.';return}
  if(!confirm('Удалить аккаунт без возможности восстановления? Твои темы и ответы сохранятся анонимно.'))return;
  db.topics.forEach(t=>{if(t.author===u.login)t.author='Удалённый пользователь';(t.replies||[]).forEach(r=>{if(r.author===u.login)r.author='Удалённый пользователь'})});
  db.users=db.users.filter(x=>x.id!==u.id);db.current=null;save();location.href='index.html';
 });
}
function login(){
 let mode='in';
 shell('<section class="content"><div class="panel auth-card"><div class="eyebrow">РАДЫ ВАС ВИДЕТЬ</div><h1 class="page-title">Ваш аккаунт</h1><p class="page-lead">Войдите, чтобы участвовать в обсуждениях, или создайте новый аккаунт.</p><div class="auth-tabs"><button type="button" id="loginTab" class="primary">Вход</button><button type="button" id="registerTab">Регистрация</button></div><form class="form" id="authForm"><label class="label">Логин<input class="field" name="login" required minlength="3" maxlength="24" autocomplete="username" placeholder="Ваш логин"></label><label class="label">Пароль<input class="field" type="password" name="password" required minlength="4" autocomplete="current-password" placeholder="Ваш пароль"></label><button class="primary" id="authSubmit">Войти</button><div id="authError" class="danger" role="alert" aria-live="polite"></div></form><div class="notice warning">Демонстрационная версия: аккаунты и пароли хранятся в памяти браузера и не защищены сервером. Не используйте здесь пароль от других сайтов.</div></div></section>');
 const setMode=m=>{mode=m;$('#loginTab').classList.toggle('primary',m==='in');$('#registerTab').classList.toggle('primary',m==='up');$('#authSubmit').textContent=m==='in'?'Войти':'Создать аккаунт';$('#authError').textContent=''};
 const showExistingLock=()=>{
  if(mode!=='in')return;
  const login=$('#authForm').elements.login.value.trim();
  if(!login){$('#authError').textContent='';return}
  const state=getLoginAttemptState(login);
  $('#authError').textContent=state.lockedUntil>Date.now()?loginLockText(state.lockedUntil):'';
 };
 $('#loginTab').addEventListener('click',()=>{setMode('in');showExistingLock()});
 $('#registerTab').addEventListener('click',()=>setMode('up'));
 $('#authForm').elements.login.addEventListener('input',showExistingLock);
 $('#authForm').addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.currentTarget,login=f.elements.login.value.trim(),password=f.elements.password.value;
  let account=db.users.find(u=>u.login.toLocaleLowerCase('ru')===login.toLocaleLowerCase('ru'));
  if(mode==='in'){
   const state=getLoginAttemptState(login);
   if(state.lockedUntil>Date.now()){$('#authError').textContent=loginLockText(state.lockedUntil);return}
   if(!account||account.password!==password){
    const failure=recordLoginFailure(login);
    if(failure.lockedUntil>Date.now())$('#authError').textContent=loginLockText(failure.lockedUntil);
    else $('#authError').textContent='Не удалось войти. Проверьте логин и пароль. Осталось попыток: '+(LOGIN_MAX_ATTEMPTS-failure.count)+' из '+LOGIN_MAX_ATTEMPTS+'.';
    return;
   }
   clearLoginFailures(login);
  }else{
   if(account){$('#authError').textContent='Этот логин уже занят. Выберите другой.';return}
   account={id:'user-'+Date.now(),login,password,role:'user',joined:Date.now()};
   db.users.push(account);
  }
  db.current=account.id;save();location.href='index.html';
 });
}
function userRow(u){
 return '<tr><td><b>'+esc(u.login)+'</b></td><td>'+badge(u.role)+'</td><td>'+(u.role==='owner'?'<span class="topic-meta">Защищённая роль</span>':'<select class="field" data-user="'+esc(u.id)+'">'+roleSelectOptions(u.role,false)+'</select>')+'</td></tr>';
}

function owner(){
 if(currentUser()?.role!=='owner'){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Эта панель доступна только основателю сообщества.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 const minRole=db.replyMinRole||'user';
 shell('<section class="content"><div class="eyebrow">УПРАВЛЕНИЕ СООБЩЕСТВОМ</div><h1 class="page-title">Панель основателя</h1><p class="page-lead">Управляйте ролями участников, правами ответов и порядком на форуме.</p><div class="stats"><div class="stat"><span class="stat-icon">'+svgIcon('people')+'</span><div><b>'+db.users.length+'</b><span>Всего аккаунтов</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('shield')+'</span><div><b>'+db.users.filter(u=>roleAtLeast(u.role,'junior_admin')&&u.role!=='owner').length+'</b><span>Администраторов</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('star')+'</span><div><b>'+db.users.filter(u=>roleAtLeast(u.role,'junior_moderator')&&!roleAtLeast(u.role,'junior_admin')).length+'</b><span>Модераторов</span></div></div></div><section class="panel reply-settings"><h2>Кто может оставлять ответы</h2><p class="page-lead">Выбери минимальную роль. Все роли выше неё тоже смогут отвечать.</p><label class="label" for="replyMinRole">Минимальная роль для ответа</label><select class="field" id="replyMinRole">'+roleSelectOptions(minRole,true)+'</select><div id="replySettingStatus" class="topic-meta" aria-live="polite">Текущее правило: '+esc(replyRoleName(minRole))+' и выше.</div></section><div class="notice warning">Важно: это статический прототип. Роли и данные хранятся в браузере и не защищены серверной авторизацией.</div><section class="panel"><div class="toolbar"><input class="field" id="memberSearch" placeholder="Найти участника..." style="max-width:360px"></div><div class="table-wrap"><table class="table"><thead><tr><th>Участник</th><th>Текущая роль</th><th>Назначить роль</th></tr></thead><tbody id="userRows">'+db.users.map(userRow).join('')+'</tbody></table></div></section></section>');
 $('#replyMinRole').addEventListener('change',e=>{
  if(currentUser()?.role!=='owner')return;
  db.replyMinRole=e.target.value;save();
  $('#replySettingStatus').textContent='Текущее правило: '+replyRoleName(db.replyMinRole)+' и выше.';
 });
 const draw=()=>{const q=$('#memberSearch').value.toLocaleLowerCase('ru');$('#userRows').innerHTML=db.users.filter(u=>u.login.toLocaleLowerCase('ru').includes(q)).map(userRow).join('')};
 $('#memberSearch').addEventListener('input',draw);
 $('#userRows').addEventListener('change',e=>{if(!e.target.matches('select[data-user]'))return;const u=db.users.find(x=>x.id===e.target.dataset.user);if(!u||u.role==='owner'){draw();return}u.role=e.target.value;save();draw()});
}

function admin(){
 if(!isStaff()){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Для просмотра панели нужны права модератора и выше.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 const topics=db.topics.slice().sort((a,b)=>b.created-a.created);
 const rows=topics.length?topics.map(t=>'<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a>'+(t.locked?'<span class="locked-mark" title="Тема заблокирована">'+svgIcon('lock')+'</span>':'')+'</h3><div class="topic-meta">'+categoryBadge(t.category)+' &nbsp; '+profileName(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div></div><div class="moderation-actions">'+(canManageTopicLock()?'<button class="btn" type="button" data-toggle-lock="'+esc(t.id)+'">'+(t.locked?'Разблокировать':'Заблокировать')+'</button>':'')+(canDeleteTopic()?'<button class="danger" type="button" data-delete="'+esc(t.id)+'">Удалить</button>':'')+'</div></article>').join(''):'';
 shell('<section class="content"><div class="eyebrow">КОМАНДА СООБЩЕСТВА</div><h1 class="page-title">Администрирование</h1><p class="page-lead">Основатель и администраторы управляют темами. Модератор может просматривать список, но не удалять и не блокировать темы.</p><section class="panel topic-list" style="margin-top:22px" id="moderationList">'+(rows||empty('Пока нечего модерировать','Новые темы появятся в соответствующих разделах.'))+'</section></section>');
 $('#moderationList').addEventListener('click',e=>{
  const lockButton=e.target.closest('[data-toggle-lock]');
  if(lockButton){
   if(!canManageTopicLock())return;
   const topic=db.topics.find(t=>t.id===lockButton.dataset.toggleLock);
   if(topic&&toggleTopicLock(topic))admin();
   return;
  }
  const deleteButton=e.target.closest('[data-delete]');
  if(!deleteButton)return;
  if(!canDeleteTopic())return;
  const topic=db.topics.find(t=>t.id===deleteButton.dataset.delete);
  if(!topic||!confirm('Удалить тему и все ответы?'))return;
  if(removeTopic(topic.id))admin();
 });
}
const page=location.pathname.split('/').pop()||'index.html';
if(page==='forum.html')forum();else if(page==='topic.html')topicPage();else if(page==='members.html')members();else if(page==='login.html')login();else if(page==='create-topic.html')createTopic();else if(page==='owner.html')owner();else if(page==='admin.html')admin();else if(page==='account.html')account();else if(page==='profile.html')profile();else home();
})();