if(location.hostname.endsWith('.github.io')){
 const legacy=document.createElement('script');
 legacy.src='assets/app-static.js';
 document.head.appendChild(legacy);
}else{
(()=>{
'use strict';

const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
 lock:'<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 chat:'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
 spark:'<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
 art:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="m16 3 5 5"/><path d="m8 16 2.5-.5L21 5a2.1 2.1 0 0 0-3-3L7.5 12.5 7 15z"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
 people:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 messages:'<path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z"/><path d="M8 9h8M8 13h6"/>',
 reply:'<path d="m9 17-5-5 5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
 trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
 star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="m18 6-12 12M6 6l12 12"/>',
 arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
 back:'<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'
};
function svgIcon(name){return '<svg class="icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICON_PATHS[name]||ICON_PATHS.chat)+'</svg>';}
async function api(url,options={}){
 const response=await fetch(url,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.error||'Ошибка сервера. Попробуйте ещё раз.');
 return data;
}
async function copyText(value){
 const text=String(value??'');
 if(navigator.clipboard?.writeText){
  await navigator.clipboard.writeText(text);
  return;
 }
 const field=document.createElement('textarea');
 field.value=text;
 field.setAttribute('readonly','');
 field.style.position='fixed';
 field.style.opacity='0';
 field.style.pointerEvents='none';
 document.body.appendChild(field);
 field.select();
 let copied=false;
 try{copied=document.execCommand('copy')}finally{field.remove()}
 if(!copied)throw new Error('Не удалось скопировать текст. Проверьте разрешение браузера.');
}
function showConfirmModal({title,message,confirmText='Удалить'}={}){
 return new Promise(resolve=>{
  const overlay=document.createElement('div');
  overlay.className='app-modal-overlay';
  overlay.innerHTML='<section class="app-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="appConfirmTitle" aria-describedby="appConfirmMessage" tabindex="-1"><div class="app-confirm-heading"><span class="app-confirm-icon">'+svgIcon('trash')+'</span><div><h2 id="appConfirmTitle">'+esc(title||'Подтвердите действие')+'</h2><p id="appConfirmMessage">'+esc(message||'Вы уверены, что хотите продолжить?')+'</p></div></div><div class="app-confirm-actions"><button class="app-modal-cancel" type="button">Отмена</button><button class="app-modal-delete" type="button">'+esc(confirmText)+'</button></div></section>';
  document.body.appendChild(overlay);
  const dialog=overlay.querySelector('.app-confirm-modal');
  const cancelButton=overlay.querySelector('.app-modal-cancel');
  const confirmButton=overlay.querySelector('.app-modal-delete');
  let finished=false;
  const finish=value=>{
   if(finished)return;
   finished=true;
   document.removeEventListener('keydown',onKeydown);
   overlay.remove();
   resolve(value);
  };
  const onKeydown=event=>{
   if(event.key==='Escape'){event.preventDefault();finish(false);return}
   if(event.key!=='Tab')return;
   const controls=[cancelButton,confirmButton];
   const first=controls[0],last=controls[controls.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  };
  cancelButton.addEventListener('click',()=>finish(false));
  confirmButton.addEventListener('click',()=>finish(true));
  overlay.addEventListener('click',event=>{if(event.target===overlay)finish(false)});
  document.addEventListener('keydown',onKeydown);
  cancelButton.focus();
 });
}
let db={users:[],categories:[],topics:[],replyMinRole:'user'};
let me=null;
function currentUser(){return me}
function roleAtLeast(role,minimum){return (ROLE_LEVEL[role]??-1)>=(ROLE_LEVEL[minimum]??99)}
function isStaff(){return roleAtLeast(me?.role,'moderator')}
function canCreateTopics(){return roleAtLeast(me?.role,'moderator')}
function canDeleteTopic(){return roleAtLeast(me?.role,'admin')}
function canManageTopicLock(){return roleAtLeast(me?.role,'admin')}
function canDeleteSection(){return me?.role==='owner'}
function canManageReplyRule(){return roleAtLeast(me?.role,'moderator')}
function effectiveReplyRole(topic){return topic?.replyMinRole&&topic.replyMinRole!=='global'?topic.replyMinRole:(db.replyMinRole||'user')}
function canReply(topic){return !!me&&(ROLE_LEVEL[me.role]??-1)>=(ROLE_LEVEL[effectiveReplyRole(topic)]??0)}
function canManageReply(reply){return !!me&&!!reply?.authorId&&reply.authorId===me.id}
function replyRoleName(role){return ROLE_NAMES[role]||'Участник'}
function roleSelectOptions(value,includeFounder=true){return ROLE_DEFINITIONS.filter(([role])=>includeFounder||role!=='owner').map(([role,label])=>'<option value="'+role+'" '+(value===role?'selected':'')+'>'+label+'</option>').join('')}
function replyRuleOptions(value){return '<option value="global" '+(value==='global'?'selected':'')+'>Общие настройки форума</option>'+roleSelectOptions(value,true)}
function replyRuleDescription(topic){const role=effectiveReplyRole(topic);return topic.replyMinRole==='global'?'Используется общее правило: '+replyRoleName(role)+' и выше.':'Для этой темы: '+replyRoleName(role)+' и выше.'}
function date(v){const d=new Date(v);return Number.isNaN(d.getTime())?'дата неизвестна':d.toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric'})}
function dateTime(v){const d=new Date(v);return Number.isNaN(d.getTime())?'':d.toLocaleString('ru-RU')}
function badge(role){return '<span class="pill role-'+esc(role)+'">'+esc(ROLE_NAMES[role]||'Участник')+'</span>'}
function categoryBadge(name){return name?'<span class="pill">'+esc(name)+'</span>':''}
function sectionUrl(category){return 'forum.html?category='+encodeURIComponent(category.id)}
function topicUrl(topic){return 'topic.html?id='+encodeURIComponent(topic.id)}
function profileUrl(user){return 'profile.html?id='+encodeURIComponent(user.id)}
function userByLogin(login){return db.users.find(user=>user.login===login)||null}
function roleNicknameClass(user){return user.role==='owner'?'owner-name':'role-name-'+String(user.role||'user').replace(/[^a-z0-9_-]/gi,'')}
function profileName(login){const user=userByLogin(login);return user?'<a class="profile-link '+roleNicknameClass(user)+'" href="'+profileUrl(user)+'">'+esc(login)+'</a>':esc(login)}
function profileAvatar(user,size=''){
 const image=user.avatarUrl?'<img src="'+esc(user.avatarUrl)+'" alt="" loading="lazy">':letter(user.login);
 return '<a class="profile-avatar-link" href="'+profileUrl(user)+'" aria-label="Открыть профиль '+esc(user.login)+'"><span class="avatar '+size+(user.avatarUrl?' has-image':'')+'">'+image+'</span></a>';
}
async function prepareAvatar(file){
 if(!file)throw new Error('Сначала выберите фотографию.');
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Поддерживаются JPEG, PNG и WebP.');
 if(file.size>5*1024*1024)throw new Error('Исходный файл не должен превышать 5 МБ.');
 if(typeof createImageBitmap!=='function')throw new Error('Этот браузер не поддерживает обработку изображений.');
 let bitmap;
 try{bitmap=await createImageBitmap(file)}catch{throw new Error('Не удалось открыть выбранное изображение.');}
 try{
  if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>25000000)throw new Error('Слишком большое разрешение фотографии.');
  const side=Math.min(bitmap.width,bitmap.height),sx=(bitmap.width-side)/2,sy=(bitmap.height-side)/2;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const context=canvas.getContext('2d');
  if(!context)throw new Error('Не удалось обработать фотографию.');
  context.fillStyle='#24272c';context.fillRect(0,0,512,512);
  context.drawImage(bitmap,sx,sy,side,side,0,0,512,512);
  const toJpeg=quality=>new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
  let blob=await toJpeg(.84);
  if(!blob)throw new Error('Не удалось подготовить фотографию.');
  if(blob.size>400*1024)blob=await toJpeg(.66);
  if(!blob||blob.size>400*1024)throw new Error('Не удалось уменьшить фотографию до 400 КБ. Выберите другое изображение.');
  return blob;
 }finally{bitmap.close?.();}
}
function letter(name){return esc(String(name||'?').trim().charAt(0).toUpperCase()||'?')}
function empty(title,description){return '<div class="empty-state"><strong>'+esc(title)+'</strong>'+esc(description)+'</div>'}
function sectionCards(){
 return db.categories.map(category=>{
  const count=db.topics.filter(topic=>!topic.locked&&topic.categoryId===category.id).length;
  return '<div class="section-item"><a class="card category" href="'+sectionUrl(category)+'"><div class="category-copy"><h3>'+esc(category.name)+'</h3><p>'+esc(category.description||'')+'</p><span class="category-count">'+count+' тем</span></div><span class="category-open">Открыть</span></a>'+(canDeleteSection()?'<button class="danger section-delete" type="button" data-delete-section="'+esc(category.id)+'">Удалить раздел</button>':'')+'</div>';
 }).join('');
}
function sectionForm(){
 if(!canDeleteSection())return '';
 return '<section class="panel" style="margin-top:22px"><div class="section-head" style="margin-top:0"><div><h2>Создать раздел</h2><p>Добавьте раздел с названием, которое выберете сами.</p></div></div><form class="form" id="sectionForm"><label class="label">Название раздела<input class="field" name="name" maxlength="60" placeholder="Введите своё название" required></label><label class="label">Описание <span class="topic-meta">Необязательно</span><textarea class="field" name="description" maxlength="240" rows="3" placeholder="Краткое описание раздела"></textarea></label><div id="sectionError" class="danger" role="alert"></div><button class="primary" type="submit">Добавить раздел</button></form></section>';
}
function bindSectionForm(render){
 $('#sectionForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget,error=$('#sectionError');
  try{
   await api('/api/categories',{method:'POST',body:JSON.stringify({name:form.elements.name.value.trim(),description:form.elements.description.value.trim()})});
   await refresh();render();
  }catch(err){error.textContent=err.message}
 });
 document.querySelectorAll('[data-delete-section]').forEach(button=>button.addEventListener('click',async()=>{
  const category=db.categories.find(item=>item.id===button.dataset.deleteSection);
  if(!category||!confirm('Удалить раздел «'+category.name+'» и все темы в нём?'))return;
  try{await api('/api/categories/'+encodeURIComponent(category.id),{method:'DELETE'});await refresh();render()}
  catch(err){alert(err.message)}
 }));
}
function topicCard(t){
 const lockedMark=t.locked?'<span class="locked-mark" title="Тема заблокирована" aria-label="Тема заблокирована">'+svgIcon('lock')+'</span>':'';
 return '<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a>'+lockedMark+'</h3><div class="topic-meta">'+categoryBadge(t.category)+' &nbsp; '+profileName(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div></div><a class="topic-open" href="'+topicUrl(t)+'">Открыть</a></article>';
}
function shell(content){
 const u=currentUser(),page=location.pathname.split('/').pop()||'index.html';
 const items=[['index.html','Разделы'],['members.html','Участники'],['help.html','Помощь']];
 if(u)items.push([profileUrl(u),'Мой профиль','profile.html']);
 if(u?.role==='owner')items.push(['owner.html','Панель основателя']);
 else if(isStaff())items.push(['admin.html','Администрирование']);
 const links=items.map(x=>'<a href="'+x[0]+'" class="'+(page===(x[2]||x[0])?'active':'')+'">'+x[1]+'</a>').join('');
 document.body.innerHTML='<header class="top"><div class="wrap nav"><button class="mobile-menu" id="menu" type="button" aria-label="Открыть меню" aria-controls="mainNav" aria-expanded="false">'+svgIcon('menu')+'</button><a class="brand" href="index.html"><span class="logo"><img src="assets/ministry-logo.svg" alt="Эмблема Министерства Общения"></span><span class="brand-copy"><strong>МИНИСТЕРСТВО ОБЩЕНИЯ</strong><small>Сообщество людей и идей</small></span></a><nav class="links" id="mainNav" aria-label="Главная навигация">'+links+'</nav><div class="actions">'+(u?'<a class="muted profile-link '+roleNicknameClass(u)+'" style="font-size:12px" href="'+profileUrl(u)+'">'+esc(u.login)+'</a><button class="btn" id="logout" type="button">Выйти</button>':'<a class="btn primary" href="login.html">Войти</a>')+'</div></div><div class="nav-backdrop" id="navBackdrop" aria-hidden="true"></div></header><main class="wrap">'+content+'</main><footer class="footer"><div class="wrap footer-inner"><strong>Министерство Общения</strong><span>Пространство для общения, идей и взаимной поддержки.</span></div></footer>';
 $('#logout')?.addEventListener('click',async()=>{try{await api('/api/auth/logout',{method:'POST',body:'{}'})}finally{location.href='index.html'}});
 const menu=$('#menu'),nav=$('#mainNav'),backdrop=$('#navBackdrop');
 const closeMenu=()=>{nav?.classList.remove('show');backdrop?.classList.remove('show');backdrop?.setAttribute('aria-hidden','true');menu?.setAttribute('aria-expanded','false');if(menu)menu.innerHTML=svgIcon('menu');document.body.classList.remove('menu-open')};
 menu?.addEventListener('click',()=>{const open=!nav.classList.contains('show');if(open){nav.classList.add('show');backdrop.classList.add('show');backdrop.setAttribute('aria-hidden','false');menu.setAttribute('aria-expanded','true');menu.innerHTML=svgIcon('close');document.body.classList.add('menu-open')}else closeMenu()});
 backdrop?.addEventListener('click',closeMenu);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
}
function home(){
 const visibleTopics=db.topics.filter(topic=>db.categories.some(category=>category.id===topic.categoryId));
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
  bindSectionForm(forum);return;
 }
 const canCreate=canCreateTopics();
 const topics=db.topics.filter(topic=>!topic.locked&&topic.categoryId===selected.id).sort((a,b)=>b.created-a.created);
 const reviewTopics=db.topics.filter(topic=>topic.locked&&topic.categoryId===selected.id).sort((a,b)=>b.created-a.created);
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
function formatReplyBody(body,highlightStatuses=false){
 const text=String(body??'');
 if(!highlightStatuses)return esc(text);
 return text.replace(/отказано|одобрено/giu,(word,offset,source)=>{
  const isWordCharacter=character=>!!character&&/[A-Za-zА-Яа-яЁё0-9_]/u.test(character);
  if(isWordCharacter(source[offset-1])||isWordCharacter(source[offset+word.length]))return esc(word);
  const className=word.toLocaleLowerCase('ru')==='отказано'?'reply-status-denied':'reply-status-approved';
  return '<span class="'+className+'">'+esc(word)+'</span>';
 });
}
function renderReplyMedia(media){
 if(!Array.isArray(media)||!media.length)return '';
 return '<div class="reply-media">'+media.map(item=>{
  const id=String(item.id||'');
  if(!id)return '';
  const url='/api/reply-media/'+encodeURIComponent(id);
  const label=item.mimeType==='image/gif'?'GIF':'Изображение';
  return '<a class="reply-media-item" href="'+url+'" target="_blank" rel="noopener noreferrer" aria-label="Открыть '+label.toLocaleLowerCase('ru')+' в полном размере"><img src="'+url+'" alt="'+label+'" loading="lazy" decoding="async"></a>';
 }).join('')+'</div>';
}
function topicPage(){
 const id=new URLSearchParams(location.search).get('id'),topic=db.topics.find(item=>item.id===id);
 if(!topic){shell('<section class="content"><div class="panel">'+empty('Тема не найдена','Возможно, её удалили или ссылка устарела.')+'<div style="text-align:center"><a class="btn primary" href="forum.html">К разделам</a></div></div></section>');return}
 const category=db.categories.find(item=>item.id===topic.categoryId);
 const backUrl=category?sectionUrl(category):'forum.html',backLabel=category?category.name:'Все разделы';
 const replies=topic.replies.length?topic.replies.map(reply=>{
  const author=userByLogin(reply.author);
  const replyAction=!topic.locked&&canReply(topic)?'<button class="reply-icon-btn" type="button" data-reply-to="'+esc(reply.id)+'" title="Ответить на сообщение" aria-label="Ответить на сообщение">'+svgIcon('reply')+'</button>':'';
  const actions='<div class="reply-actions">'+replyAction+'<button class="reply-icon-btn" type="button" data-copy-reply="'+esc(reply.id)+'" title="Скопировать ответ" aria-label="Скопировать ответ">'+svgIcon('copy')+'</button>'+(canManageReply(reply)?'<button class="reply-icon-btn" type="button" data-edit-reply="'+esc(reply.id)+'" title="Редактировать ответ" aria-label="Редактировать ответ">'+svgIcon('edit')+'</button><button class="reply-icon-btn reply-delete-btn" type="button" data-delete-reply="'+esc(reply.id)+'" title="Удалить ответ" aria-label="Удалить ответ">'+svgIcon('trash')+'</button>':'')+'</div>';
  const replyReference=reply.replyToId
   ? '<button class="reply-reference" type="button" data-goto-reply="'+esc(reply.replyToId)+'"><span class="reply-reference-label">Ответ на сообщение · '+esc(reply.replyToAuthor||'пользователь')+'</span><span class="reply-reference-text">'+esc(String(reply.replyToBody||'').replace(/\s+/g,' ').slice(0,180))+'</span></button>'
   : '';
  return '<article class="reply-card" data-reply-id="'+esc(reply.id)+'"><div class="userline">'+(author?profileAvatar(author):'<span class="avatar">'+letter(reply.author)+'</span>')+'<div><b>'+profileName(reply.author)+'</b><div class="topic-meta">'+dateTime(reply.created)+'</div></div></div>'+replyReference+'<p class="reply-body">'+formatReplyBody(reply.body,!!author&&roleAtLeast(author.role,'senior_admin'))+'</p>'+renderReplyMedia(reply.media)+actions+'</article>';
 }).join(''):empty('Пока нет ответов','Станьте первым, кто присоединится к обсуждению.');
 const lockButton=canManageTopicLock()?'<button class="btn" type="button" id="toggleTopicLock">'+(topic.locked?'Разблокировать тему':'Заблокировать тему')+'</button>':'';
 const deleteButton=canDeleteTopic()?'<button class="danger" type="button" id="deleteTopic">Удалить тему</button>':'';
 const replyRule=canCreateTopics()?'<section class="panel reply-settings"><h2>Настройки ответов</h2><p class="page-lead">Выберите, с какой роли можно отвечать именно в этой теме.</p><label class="label" for="topicReplyMinRole">Минимальная роль для ответа</label><select class="field" id="topicReplyMinRole">'+replyRuleOptions(topic.replyMinRole||'global')+'</select><div id="topicReplySettingStatus" class="topic-meta" aria-live="polite">'+esc(replyRuleDescription(topic))+'</div></section>':'';
 let replyArea='';
 if(topic.locked)replyArea='<div class="notice warning">Тема на рассмотрении. Оставлять новые ответы временно нельзя. Ожидайте: тема будет разблокирована администратором или основателем.</div>';
 else if(!currentUser())replyArea='<div class="notice">Чтобы ответить, <a href="login.html"><strong>войдите в аккаунт</strong></a>.</div>';
 else if(!canReply(topic))replyArea='<div class="notice warning">Ответы разрешены начиная с роли: '+esc(replyRoleName(effectiveReplyRole(topic)))+' и выше.</div>';
 else replyArea='<form class="panel form" id="replyForm"><div class="reply-target-preview" id="replyTargetPreview" hidden><div class="reply-target-copy"><span>Ответ на сообщение</span><strong id="replyTargetAuthor"></strong><p id="replyTargetText"></p></div><button class="reply-target-clear" id="clearReplyTarget" type="button" title="Отменить ответ" aria-label="Отменить ответ">'+svgIcon('close')+'</button></div><label class="label">Сообщение<textarea class="field" name="body" placeholder="Напишите ответ..." required maxlength="5000"></textarea></label><div class="reply-media-tools"><input id="replyMediaInput" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden><button class="reply-media-pick" id="chooseReplyMedia" type="button">＋ Добавить изображения / GIF</button><button class="reply-media-clear" id="clearReplyMedia" type="button" hidden>Очистить</button><span class="topic-meta">До 3 файлов, каждый не более 5 МБ. JPEG, PNG, WebP, GIF.</span></div><div class="reply-media-previews" id="replyMediaPreviews"></div><div class="reply-media-error danger" id="replyMediaError" role="alert"></div><button class="primary" type="submit">Отправить ответ</button></form>';
 shell('<section class="content"><a class="topic-meta section-back" href="'+backUrl+'">'+svgIcon('back')+' '+esc(backLabel)+'</a><article class="panel topic-detail" style="margin-top:15px"><div class="eyebrow">ТЕМА РАЗДЕЛА</div><div class="topic-heading-line"><h1 class="page-title">'+esc(topic.title)+'</h1>'+(topic.locked?'<span class="locked-mark large" title="Тема заблокирована" aria-label="Тема заблокирована">'+svgIcon('lock')+'</span>':'')+'</div><div class="topic-meta">Автор: '+profileName(topic.author)+' · '+dateTime(topic.created)+'</div><p class="topic-body">'+esc(topic.body)+'</p>'+(lockButton||deleteButton?'<div class="topic-actions">'+lockButton+deleteButton+'</div>':'')+'</article>'+replyRule+'<div class="section-head"><div><h2>Ответы</h2><p>'+topic.replies.length+' сообщений в обсуждении</p></div></div><section class="panel" id="replyList">'+replies+'</section><div class="section-head"><h2>Ваш ответ</h2></div>'+replyArea+'</section>');
 $('#topicReplyMinRole')?.addEventListener('change',async e=>{
  try{await api('/api/topics/'+encodeURIComponent(topic.id),{method:'PATCH',body:JSON.stringify({replyMinRole:e.target.value})});location.reload()}
  catch(err){alert(err.message);location.reload()}
 });
 $('#toggleTopicLock')?.addEventListener('click',async()=>{
  try{await api('/api/topics/'+encodeURIComponent(topic.id),{method:'PATCH',body:JSON.stringify({locked:!topic.locked})});location.reload()}
  catch(err){alert(err.message)}
 });
 $('#deleteTopic')?.addEventListener('click',async()=>{
  if(!confirm('Удалить тему и все ответы?'))return;
  try{await api('/api/topics/'+encodeURIComponent(topic.id),{method:'DELETE'});location.href=category?sectionUrl(category):'forum.html'}
  catch(err){alert(err.message)}
 });
 let replyToId=null;
 const replyTargetPreview=$('#replyTargetPreview');
 const replyTargetAuthor=$('#replyTargetAuthor');
 const replyTargetText=$('#replyTargetText');
 const replyTextarea=$('#replyForm textarea[name="body"]');
 const clearReplyTarget=()=>{
  replyToId=null;
  if(replyTargetPreview)replyTargetPreview.hidden=true;
  if(replyTargetAuthor)replyTargetAuthor.textContent='';
  if(replyTargetText)replyTargetText.textContent='';
 };
 $('#clearReplyTarget')?.addEventListener('click',clearReplyTarget);
 const mediaInput=$('#replyMediaInput');
 const mediaPreviews=$('#replyMediaPreviews');
 const mediaError=$('#replyMediaError');
 const clearMediaButton=$('#clearReplyMedia');
 let previewUrls=[];
 const releasePreviewUrls=()=>{
  previewUrls.forEach(url=>URL.revokeObjectURL(url));
  previewUrls=[];
 };
 const clearSelectedMedia=()=>{
  if(mediaInput)mediaInput.value='';
  releasePreviewUrls();
  if(mediaPreviews)mediaPreviews.innerHTML='';
  if(mediaError)mediaError.textContent='';
  if(clearMediaButton)clearMediaButton.hidden=true;
 };
 $('#chooseReplyMedia')?.addEventListener('click',()=>mediaInput?.click());
 clearMediaButton?.addEventListener('click',clearSelectedMedia);
 mediaInput?.addEventListener('change',()=>{
  const files=Array.from(mediaInput.files||[]);
  releasePreviewUrls();
  if(mediaPreviews)mediaPreviews.innerHTML='';
  if(mediaError)mediaError.textContent='';
  if(clearMediaButton)clearMediaButton.hidden=true;
  const accepted=['image/jpeg','image/png','image/webp','image/gif'];
  if(files.length>3){
   mediaError.textContent='К одному ответу можно прикрепить не более 3 файлов.';
   mediaInput.value='';
   return;
  }
  const invalid=files.find(file=>!accepted.includes(file.type)||file.size===0||file.size>5*1024*1024);
  if(invalid){
   mediaError.textContent='Выберите JPEG, PNG, WebP или GIF размером не более 5 МБ каждый.';
   mediaInput.value='';
   return;
  }
  mediaPreviews.innerHTML=files.map(file=>{
   const url=URL.createObjectURL(file);
   previewUrls.push(url);
   return '<div class="reply-media-preview"><img src="'+url+'" alt=""><span>'+esc(file.name)+'</span></div>';
  }).join('');
  clearMediaButton.hidden=files.length===0;
 });
 $('#replyForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const button=form.querySelector('button[type="submit"]');
  const body=form.elements.body.value.trim();
  const files=Array.from(mediaInput?.files||[]);
  if(!body){
   mediaError.textContent='Введите текст ответа.';
   return;
  }
  if(button)button.disabled=true;
  if(mediaError)mediaError.textContent='';
  try{
   const created=await api('/api/topics/'+encodeURIComponent(topic.id)+'/replies',{method:'POST',body:JSON.stringify({body,replyToId})});
   try{
    for(const file of files){
     await api('/api/replies/'+encodeURIComponent(created.id)+'/media',{
      method:'POST',
      body:file,
      headers:{'Content-Type':file.type}
     });
    }
   }catch(uploadError){
    try{
     await api('/api/replies/'+encodeURIComponent(created.id),{method:'DELETE'});
     throw new Error('Не удалось загрузить изображение. Ответ не был опубликован. '+uploadError.message);
    }catch(cleanupError){
     if(cleanupError.message.startsWith('Не удалось загрузить изображение.'))throw cleanupError;
     throw new Error('Не удалось загрузить изображение; проверьте соединение и обновите тему. '+uploadError.message);
    }
   }
   location.reload();
  }catch(err){
   alert(err.message);
   if(button)button.disabled=false;
  }
 });
 $('#replyList')?.addEventListener('click',async e=>{
  const replyToButton=e.target.closest('[data-reply-to]');
  if(replyToButton){
   const target=topic.replies.find(item=>item.id===replyToButton.dataset.replyTo);
   if(!target||!replyTextarea||!replyTargetPreview)return;
   replyToId=target.id;
   replyTargetAuthor.textContent=target.author;
   const excerpt=String(target.body||'').replace(/\s+/g,' ').trim();
   replyTargetText.textContent=excerpt.length>180?excerpt.slice(0,180)+'…':excerpt;
   replyTargetPreview.hidden=false;
   $('#replyForm')?.scrollIntoView({behavior:'smooth',block:'center'});
   replyTextarea.focus({preventScroll:true});
   return;
  }

  const referenceButton=e.target.closest('[data-goto-reply]');
  if(referenceButton){
   const targetCard=Array.from(document.querySelectorAll('[data-reply-id]'))
    .find(element=>element.dataset.replyId===referenceButton.dataset.gotoReply);
   if(targetCard){
    targetCard.scrollIntoView({behavior:'smooth',block:'center'});
    targetCard.classList.add('reply-highlight');
    setTimeout(()=>targetCard.classList.remove('reply-highlight'),1400);
   }
   return;
  }

  const copyButton=e.target.closest('[data-copy-reply]');
  if(copyButton){
   const reply=topic.replies.find(item=>item.id===copyButton.dataset.copyReply);
   if(!reply)return;
   try{
    await copyText(reply.body);
    copyButton.classList.add('is-copied');
    copyButton.innerHTML=svgIcon('check');
    copyButton.title='Скопировано';
    copyButton.setAttribute('aria-label','Скопировано');
    setTimeout(()=>{
     if(!copyButton.isConnected)return;
     copyButton.classList.remove('is-copied');
     copyButton.innerHTML=svgIcon('copy');
     copyButton.title='Скопировать ответ';
     copyButton.setAttribute('aria-label','Скопировать ответ');
    },1400);
   }catch(err){alert(err.message)}
   return;
  }

  const editButton=e.target.closest('[data-edit-reply]');
  if(editButton){
   const reply=topic.replies.find(item=>item.id===editButton.dataset.editReply);
   if(!reply||!canManageReply(reply))return;
   const article=editButton.closest('[data-reply-id]');
   const bodyElement=article?.querySelector('.reply-body');
   if(!article||!bodyElement)return;
   bodyElement.outerHTML='<form class="reply-edit-form" data-edit-reply-form="'+esc(reply.id)+'"><label class="label">Текст ответа<textarea class="field" name="body" maxlength="5000" required>'+esc(reply.body)+'</textarea></label><div class="reply-editor-actions"><button class="primary" type="submit">Сохранить</button><button class="btn" type="button" data-cancel-reply-edit>Отмена</button></div><div class="reply-edit-error danger" role="alert"></div></form>';
   article.querySelector('.reply-actions')?.remove();
   return;
  }

  const cancelButton=e.target.closest('[data-cancel-reply-edit]');
  if(cancelButton){topicPage();return}

  const deleteButton=e.target.closest('[data-delete-reply]');
  if(!deleteButton)return;
  const reply=topic.replies.find(item=>item.id===deleteButton.dataset.deleteReply);
  if(!reply||!canManageReply(reply))return;
  const confirmed=await showConfirmModal({
   title:'Удалить ответ?',
   message:'Вы уверены, что хотите удалить этот ответ? Это действие нельзя отменить.',
   confirmText:'Удалить'
  });
  if(!confirmed)return;
  deleteButton.disabled=true;
  try{
   await api('/api/replies/'+encodeURIComponent(reply.id),{method:'DELETE'});
   await refresh();
   topicPage();
  }catch(err){
   alert(err.message);
   deleteButton.disabled=false;
  }
 });
 $('#replyList')?.addEventListener('submit',async e=>{
  const form=e.target.closest('[data-edit-reply-form]');
  if(!form)return;
  e.preventDefault();
  const reply=topic.replies.find(item=>item.id===form.dataset.editReplyForm);
  if(!reply||!canManageReply(reply)){topicPage();return}
  const body=form.elements.body.value.trim();
  const error=form.querySelector('.reply-edit-error');
  const button=form.querySelector('button[type="submit"]');
  if(!body){error.textContent='Ответ не может быть пустым.';return}
  button.disabled=true;
  try{
   await api('/api/replies/'+encodeURIComponent(reply.id),{method:'PATCH',body:JSON.stringify({body})});
   await refresh();
   topicPage();
  }catch(err){
   error.textContent=err.message;
   button.disabled=false;
  }
 });
}
function createTopic(){
 const requested=new URLSearchParams(location.search).get('category')||'';
 const selected=db.categories.find(category=>category.id===requested||category.name===requested);
 if(!currentUser()){location.href='login.html';return}
 if(!canCreateTopics()){
  shell('<section class="content"><div class="panel">'+empty('Недостаточно прав','Создавать темы могут только основатель, администраторы и модераторы.')+'<div style="text-align:center"><a class="btn" href="'+(selected?sectionUrl(selected):'forum.html')+'">Вернуться</a></div></div></section>');return;
 }
 if(!selected){
  shell('<section class="content"><div class="panel">'+empty('Сначала выберите раздел','Создать тему можно только внутри уже существующего раздела.')+'<div style="text-align:center"><a class="btn primary" href="forum.html">К разделам</a></div></div></section>');return;
 }
 shell('<section class="content"><a class="topic-meta section-back" href="'+sectionUrl(selected)+'">'+svgIcon('back')+' '+esc(selected.name)+'</a><div class="panel" style="max-width:720px;margin-top:15px"><div class="eyebrow">НОВАЯ ПУБЛИКАЦИЯ</div><h1 class="page-title">Создать тему</h1><p class="page-lead">Тема будет опубликована только в выбранном разделе.</p><div class="selected-category"><div><span class="selected-label">Раздел публикации</span><strong>'+esc(selected.name)+'</strong></div></div><form class="form" id="topicForm" style="margin-top:23px"><label class="label">Заголовок<input class="field" name="title" maxlength="120" placeholder="Кратко обозначьте тему" required></label><label class="label">Текст сообщения<textarea class="field" name="body" maxlength="10000" placeholder="Напишите подробнее..." required></textarea></label><label class="label">Кто может оставлять ответы<select class="field" name="replyMinRole">'+replyRuleOptions('global')+'</select><span class="topic-meta">Это правило будет действовать только для созданной темы. Его можно изменить позже.</span></label><div id="topicError" class="danger" role="alert"></div><button class="primary">Опубликовать в разделе</button></form></div></section>');
 $('#topicForm').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.currentTarget;
  try{await api('/api/topics',{method:'POST',body:JSON.stringify({title:f.elements.title.value.trim(),body:f.elements.body.value.trim(),categoryId:selected.id,replyMinRole:f.elements.replyMinRole.value||'global'})});location.href=sectionUrl(selected)}
  catch(err){$('#topicError').textContent=err.message}
 });
}
function members(){
 const list=db.users.slice().sort((a,b)=>(ROLE_LEVEL[b.role]??-1)-(ROLE_LEVEL[a.role]??-1)).map(u=>'<article class="topic-row"><div class="userline">'+profileAvatar(u)+'<div><b><a class="profile-link '+roleNicknameClass(u)+'" href="'+profileUrl(u)+'">'+esc(u.login)+'</a></b><div style="margin-top:6px">'+badge(u.role)+'</div></div></div><span class="topic-meta">С нами с '+date(u.joined)+'</span></article>').join('');
 shell('<section class="content"><div class="eyebrow">ЛЮДИ СООБЩЕСТВА</div><h1 class="page-title">Участники</h1><p class="page-lead">Познакомьтесь с людьми, которые участвуют в жизни Министерства Общения.</p><section class="panel topic-list" style="margin-top:22px">'+(list||empty('Список пока пуст','Зарегистрируйтесь, чтобы стать первым участником.'))+'</section></section>');
}
function profile(){
 const id=new URLSearchParams(location.search).get('id');
 const user=db.users.find(item=>item.id===id);
 if(!user){
  shell('<section class="content"><div class="panel">'+empty('Профиль не найден','Возможно, аккаунт был удалён или ссылка устарела.')+'<div style="text-align:center"><a class="btn primary" href="members.html">К участникам</a></div></div></section>');
  return;
 }
 const ownProfile=me?.id===user.id;
 const ownTopics=db.topics.filter(topic=>topic.author===user.login).sort((a,b)=>b.created-a.created);
 const ownReplies=db.topics.flatMap(topic=>(topic.replies||[]).filter(reply=>reply.author===user.login).map(reply=>({topic,reply}))).sort((a,b)=>b.reply.created-a.reply.created);
 const recentReplies=ownReplies.slice(0,5).map(({topic,reply})=>'<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(topic)+'">'+esc(topic.title)+'</a></h3><p class="topic-meta">'+dateTime(reply.created)+'</p><p class="profile-reply-preview">'+esc(reply.body)+'</p></div></div></article>').join('');
 const ownTopicCards=ownTopics.map(topicCard).join('');
 const avatarControls=!ownProfile?'':'<section class="panel reply-settings profile-avatar-controls"><h2>Аватар профиля</h2><p class="page-lead">Загрузи фотографию JPEG, PNG или WebP. Она будет отображаться в профиле, списке участников и рядом с твоими ответами. Исходный файл — до 5 МБ, сохранённый аватар — до 400 КБ.</p><form class="form" id="avatarForm"><label class="label">Выбрать фотографию<input class="field" type="file" name="avatar" accept="image/jpeg,image/png,image/webp" required></label><div id="avatarStatus" class="topic-meta" role="status" aria-live="polite"></div><button class="primary" type="submit">Установить аватар</button></form></section>';
 const ownControls=!ownProfile?'':user.role==='owner'
  ?'<section class="panel reply-settings profile-account-controls"><h2>Управление аккаунтом</h2><div class="notice warning">Аккаунт основателя защищён. Его нельзя удалить.</div></section>'
  :'<section class="panel reply-settings profile-account-controls"><h2>Удалить аккаунт</h2><p class="page-lead">Удаление необратимо. Твои темы и ответы останутся на форуме, но имя автора будет заменено на «Удалённый пользователь».</p><form class="form" id="deleteAccountForm"><label class="label">Подтверди пароль<input class="field" type="password" name="password" required autocomplete="current-password"></label><div id="deleteAccountError" class="danger" role="alert"></div><button class="danger" type="submit">Удалить мой аккаунт</button></form></section>';
 shell('<section class="content"><a class="topic-meta section-back" href="members.html">'+svgIcon('back')+' Все участники</a><section class="panel profile-header"><div class="profile-identity">'+profileAvatar(user,'avatar-large')+'<div class="profile-title"><h1 class="page-title '+(user.role==='owner'?'owner-name-heading':roleNicknameClass(user))+'">'+esc(user.login)+'</h1>'+badge(user.role)+'<p class="topic-meta">На форуме с '+date(user.joined)+'</p></div></div></section>'+avatarControls+'<div class="stats profile-stats"><div class="stat"><div><b>'+ownTopics.length+'</b><span>Создано тем</span></div></div><div class="stat"><div><b>'+ownReplies.length+'</b><span>Ответов</span></div></div><div class="stat"><div><b>'+date(user.joined)+'</b><span>Дата регистрации</span></div></div></div><div class="section-head"><div><h2>Темы пользователя</h2><p>Публикации, созданные этим участником.</p></div></div><section class="panel topic-list">'+(ownTopicCards||empty('Тем пока нет','Пользователь ещё не создавал темы.'))+'</section><div class="section-head"><div><h2>Последние ответы</h2><p>Недавняя активность в обсуждениях.</p></div></div><section class="panel topic-list">'+(recentReplies||empty('Ответов пока нет','Пользователь ещё не оставлял ответы.'))+'</section>'+ownControls+'</section>');
 $('#avatarForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget,status=$('#avatarStatus'),button=form.querySelector('button[type="submit"]');
  status.textContent='';button.disabled=true;
  try{
   const blob=await prepareAvatar(form.elements.avatar.files?.[0]);
   await api('/api/me/avatar',{method:'PUT',body:blob,headers:{'Content-Type':'image/jpeg'}});
   status.textContent='Аватар сохранён.';
   location.reload();
  }catch(error){status.textContent=error.message;button.disabled=false}
 });
 $('#deleteAccountForm')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget,error=$('#deleteAccountError');
  if(!confirm('Удалить аккаунт без возможности восстановления? Твои темы и ответы сохранятся анонимно.'))return;
  error.textContent='';
  const submitButton=form.querySelector('button[type="submit"]');
  submitButton.disabled=true;
  try{await api('/api/account/delete',{method:'POST',body:JSON.stringify({password:form.elements.password.value})});location.href='index.html'}
  catch(err){error.textContent=err.message;submitButton.disabled=false}
 });
}
function account(){
 if(!me){location.href='login.html';return}
 location.replace(profileUrl(me));
}
function login(){
 shell('<section class="content"><div class="panel auth-card"><div class="eyebrow">РАДЫ ВАС ВИДЕТЬ</div><h1 class="page-title">Ваш аккаунт</h1><p class="page-lead">Войдите, чтобы участвовать в обсуждениях, или создайте новый аккаунт.</p><div id="authContent"><div class="notice">Проверяем состояние форума...</div></div></div></section>');
 api('/api/setup/status').then(status=>{
  if(status.setupNeeded){
   $('#authContent').innerHTML='<div class="notice warning">Первоначальная настройка: создайте главный аккаунт основателя. Только первый аккаунт получит роль основателя. Используйте уникальный пароль длиной не менее 10 символов.</div><form class="form" id="setupForm"><label class="label">Логин основателя<input class="field" name="login" required minlength="3" maxlength="24" autocomplete="username"></label><label class="label">Новый пароль<input class="field" type="password" name="password" required minlength="10" maxlength="128" autocomplete="new-password"></label><button class="primary">Создать аккаунт основателя</button><div id="authError" class="danger" role="alert"></div></form>';
   $('#setupForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;try{await api('/api/setup/owner',{method:'POST',body:JSON.stringify({login:f.elements.login.value,password:f.elements.password.value})});location.href='index.html'}catch(err){$('#authError').textContent=err.message}});
   return;
  }
  $('#authContent').innerHTML='<div class="auth-tabs"><button type="button" id="loginTab" class="primary">Вход</button><button type="button" id="registerTab">Регистрация</button></div><form class="form" id="authForm"><label class="label">Логин<input class="field" name="login" required minlength="3" maxlength="24" autocomplete="username" placeholder="Ваш логин"></label><label class="label">Пароль<input class="field" type="password" name="password" required minlength="10" maxlength="128" autocomplete="current-password" placeholder="Ваш пароль"></label><button class="primary" id="authSubmit">Войти</button><div id="authError" class="danger" role="alert" aria-live="polite"></div></form>';
  let mode='in';
  const setMode=m=>{mode=m;$('#loginTab').classList.toggle('primary',m==='in');$('#registerTab').classList.toggle('primary',m==='up');$('#authSubmit').textContent=m==='in'?'Войти':'Создать аккаунт';$('#authError').textContent=''};
  $('#loginTab').addEventListener('click',()=>setMode('in'));
  $('#registerTab').addEventListener('click',()=>setMode('up'));
  $('#authForm').addEventListener('submit',async e=>{
   e.preventDefault();const f=e.currentTarget;
   try{await api(mode==='in'?'/api/auth/login':'/api/auth/register',{method:'POST',body:JSON.stringify({login:f.elements.login.value.trim(),password:f.elements.password.value})});location.href='index.html'}
   catch(err){$('#authError').textContent=err.message}
  });
 }).catch(err=>{$('#authContent').innerHTML='<div class="notice warning">'+esc(err.message)+'</div>'});
}
function userRow(u){
 return '<tr><td><b>'+esc(u.login)+'</b></td><td>'+badge(u.role)+'</td><td>'+(u.role==='owner'?'<span class="topic-meta">Защищённая роль</span>':'<select class="field" data-user="'+esc(u.id)+'">'+roleSelectOptions(u.role,false)+'</select>')+'</td></tr>';
}
function owner(){
 if(currentUser()?.role!=='owner'){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Эта панель доступна только основателю сообщества.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 const minRole=db.replyMinRole||'user';
 const resetPasswordOptions=db.users.filter(u=>u.role!=='owner').map(u=>'<option value="'+esc(u.id)+'">'+esc(u.login)+' — '+esc(replyRoleName(u.role))+'</option>').join('');
 shell('<section class="content"><div class="eyebrow">УПРАВЛЕНИЕ СООБЩЕСТВОМ</div><h1 class="page-title">Панель основателя</h1><p class="page-lead">Управляйте ролями участников, правами ответов и порядком на форуме.</p><div class="stats"><div class="stat"><span class="stat-icon">'+svgIcon('people')+'</span><div><b>'+db.users.length+'</b><span>Всего аккаунтов</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('shield')+'</span><div><b>'+db.users.filter(u=>roleAtLeast(u.role,'junior_admin')&&u.role!=='owner').length+'</b><span>Администраторов</span></div></div><div class="stat"><span class="stat-icon">'+svgIcon('star')+'</span><div><b>'+db.users.filter(u=>roleAtLeast(u.role,'junior_moderator')&&!roleAtLeast(u.role,'junior_admin')).length+'</b><span>Модераторов</span></div></div></div><section class="panel reply-settings"><h2>Кто может оставлять ответы</h2><p class="page-lead">Выбери минимальную роль. Все роли выше неё тоже смогут отвечать.</p><label class="label" for="replyMinRole">Минимальная роль для ответа</label><select class="field" id="replyMinRole">'+roleSelectOptions(minRole,true)+'</select><div id="replySettingStatus" class="topic-meta" aria-live="polite">Текущее правило: '+esc(replyRoleName(minRole))+' и выше.</div></section><section class="panel password-reset-panel"><h2>Сброс пароля участника</h2><p class="page-lead">Для восстановления старых аккаунтов, если прежний пароль превышал ограничение bcrypt. Подтверждение текущего пароля основателя обязательно; после сброса все активные сессии участника завершатся.</p><form class="form" id="memberPasswordResetForm"><label class="label">Участник<select class="field" name="userId" required>'+ (resetPasswordOptions||'<option value="">Нет участников для сброса</option>') +'</select></label><label class="label">Текущий пароль основателя<input class="field" type="password" name="ownerPassword" minlength="10" maxlength="128" required autocomplete="current-password"></label><label class="label">Новый пароль участника<input class="field" type="password" name="newPassword" minlength="10" maxlength="128" required autocomplete="new-password"></label><div id="passwordResetStatus" class="topic-meta" role="status"></div><div id="passwordResetError" class="danger" role="alert"></div><button class="primary" type="submit">Сбросить пароль участника</button></form></section><section class="panel"><div class="toolbar"><input class="field" id="memberSearch" placeholder="Найти участника..." style="max-width:360px"></div><div class="table-wrap"><table class="table"><thead><tr><th>Участник</th><th>Текущая роль</th><th>Назначить роль</th></tr></thead><tbody id="userRows">'+db.users.map(userRow).join('')+'</tbody></table></div></section></section>');
 $('#replyMinRole').addEventListener('change',async e=>{try{await api('/api/settings/reply-min-role',{method:'PATCH',body:JSON.stringify({role:e.target.value})});db.replyMinRole=e.target.value;$('#replySettingStatus').textContent='Текущее правило: '+replyRoleName(db.replyMinRole)+' и выше.'}catch(err){alert(err.message);location.reload()}});
 $('#memberPasswordResetForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const status=$('#passwordResetStatus');
  const error=$('#passwordResetError');
  const button=form.querySelector('button[type="submit"]');
  const userId=form.elements.userId.value;
  if(!userId){error.textContent='Выберите участника.';return}
  error.textContent='';
  status.textContent='';
  button.disabled=true;
  try{
   await api('/api/users/'+encodeURIComponent(userId)+'/password',{
    method:'PATCH',
    body:JSON.stringify({
     ownerPassword:form.elements.ownerPassword.value,
     newPassword:form.elements.newPassword.value
    })
   });
   form.elements.ownerPassword.value='';
   form.elements.newPassword.value='';
   status.textContent='Пароль обновлён. Все активные сессии участника завершены.';
  }catch(err){error.textContent=err.message}
  finally{button.disabled=false}
 });
 const draw=()=>{const q=$('#memberSearch').value.toLocaleLowerCase('ru');$('#userRows').innerHTML=db.users.filter(u=>u.login.toLocaleLowerCase('ru').includes(q)).map(userRow).join('')};
 $('#memberSearch').addEventListener('input',draw);
 $('#userRows').addEventListener('change',async e=>{if(!e.target.matches('select[data-user]'))return;try{await api('/api/users/'+encodeURIComponent(e.target.dataset.user)+'/role',{method:'PATCH',body:JSON.stringify({role:e.target.value})});await refresh();draw()}catch(err){alert(err.message);draw()}});
}
function admin(){
 if(!isStaff()){shell('<section class="content"><div class="panel">'+empty('Нет доступа','Для просмотра панели нужны права модератора и выше.')+'<div style="text-align:center"><a class="btn primary" href="login.html">Войти</a></div></div></section>');return}
 const topics=db.topics.slice().sort((a,b)=>b.created-a.created);
 const rows=topics.length?topics.map(t=>'<article class="topic-row"><div class="topic-main"><div class="topic-copy"><h3 class="topic-title-line"><a href="'+topicUrl(t)+'">'+esc(t.title)+'</a>'+(t.locked?'<span class="locked-mark" title="Тема заблокирована">'+svgIcon('lock')+'</span>':'')+'</h3><div class="topic-meta">'+categoryBadge(t.category)+' &nbsp; '+profileName(t.author)+' · '+date(t.created)+' · '+(t.replies||[]).length+' ответов</div></div></div><div class="moderation-actions">'+(canManageTopicLock()?'<button class="btn" type="button" data-toggle-lock="'+esc(t.id)+'">'+(t.locked?'Разблокировать':'Заблокировать')+'</button>':'')+(canDeleteTopic()?'<button class="danger" type="button" data-delete="'+esc(t.id)+'">Удалить</button>':'')+'</div></article>').join(''):'';
 shell('<section class="content"><div class="eyebrow">КОМАНДА СООБЩЕСТВА</div><h1 class="page-title">Администрирование</h1><p class="page-lead">Основатель и администраторы управляют темами. Модератор может просматривать список, но не удалять и не блокировать темы.</p><section class="panel topic-list" style="margin-top:22px" id="moderationList">'+(rows||empty('Пока нечего модерировать','Новые темы появятся в соответствующих разделах.'))+'</section></section>');
 $('#moderationList').addEventListener('click',async e=>{
  const lockButton=e.target.closest('[data-toggle-lock]');
  if(lockButton){try{const topic=db.topics.find(t=>t.id===lockButton.dataset.toggleLock);if(!topic)return;await api('/api/topics/'+encodeURIComponent(topic.id),{method:'PATCH',body:JSON.stringify({locked:!topic.locked})});await refresh();admin()}catch(err){alert(err.message)}return}
  const deleteButton=e.target.closest('[data-delete]');
  if(!deleteButton||!canDeleteTopic())return;
  const topic=db.topics.find(t=>t.id===deleteButton.dataset.delete);
  if(!topic||!confirm('Удалить тему и все ответы?'))return;
  try{await api('/api/topics/'+encodeURIComponent(topic.id),{method:'DELETE'});await refresh();admin()}catch(err){alert(err.message)}
 });
}
function help(){
 const example='1. Ваш никнейм:\\n2. Ваш возраст:\\n3. Сколько времени готовы уделять группе ежедневно:\\n4. Почему хотите получить эту роль:\\n5. Есть ли опыт работы в составе администрации:';
 const exampleHtml=esc(example).replace(/\\n/g,'<br>');
 const completed='1. Ваш никнейм: Ваш ник\\n2. Ваш возраст: Ваш возраст\\n3. Сколько времени готовы уделять группе ежедневно: Ваш ответ\\n4. Почему хотите получить эту роль: Ваш ответ\\n5. Есть ли опыт работы в составе администрации: Ваш ответ';
 const completedHtml=esc(completed).replace(/\\n/g,'<br>');
 const stepInfo=[
  ['Откройте тему с нужной должностью','Перейдите в раздел с заявлениями и откройте тему той роли, на которую собираетесь подать заявление.'],
  ['Выделите форму подачи','Найдите в сообщении блок «Форма подачи» и выделите весь шаблон от первого до последнего пункта.'],
  ['Скопируйте шаблон','Нажмите «Копировать» в контекстном меню или используйте сочетание Ctrl + C.'],
  ['Перейдите к полю ответа','Внизу этой же темы найдите поле для нового ответа и нажмите на него.'],
  ['Вставьте форму и заполните','Вставьте скопированный шаблон сочетанием Ctrl + V. Заполните каждый пункт своими ответами.'],
  ['Проверьте и отправьте','Проверьте, что ни один пункт не пропущен, затем нажмите «Отправить ответ».']
 ];
 shell('<section class="content help-page"><div class="eyebrow">ЦЕНТР ПОМОЩИ</div><h1 class="page-title">Как подать заявление на роль</h1><p class="page-lead">Посмотрите наглядную демонстрацию: курсор покажет, где найти форму, как скопировать её, вставить в ответ и отправить заполненное заявление.</p><section class="help-video-card"><div class="help-video-heading"><div><span class="help-video-kicker">ПОШАГОВАЯ ДЕМОНСТРАЦИЯ</span><h2>Подача заявления на форуме</h2></div><span class="help-video-duration">00:31</span></div><div class="help-demo-frame" id="helpDemoFrame"><div class="help-browser-chrome"><span class="help-browser-dots"><i></i><i></i><i></i></span><span class="help-browser-address">forum-web-production.up.railway.app / topic.html</span><span class="help-browser-lock">●</span></div><div class="help-demo-app"><div class="help-demo-appbar"><span class="help-demo-logo">МО</span><span class="help-demo-brand">МИНИСТЕРСТВО ОБЩЕНИЯ</span><span class="help-demo-nav">Разделы&nbsp;&nbsp; Участники&nbsp;&nbsp; Помощь</span></div><div class="help-demo-columns"><aside class="help-demo-sidebar"><span>ФОРУМ</span><div>Разделы</div><div class="is-current">Заявления</div><div>Участники</div></aside><div class="help-demo-main" id="helpScene"></div></div></div><div class="help-cursor" id="helpCursor" aria-hidden="true"><svg viewBox="0 0 26 34"><path d="M3 2 3 27 9.5 20.5 14.5 31 19 29 14 18.5 23 18.5Z" fill="#fff" stroke="#17191d" stroke-width="1.8" stroke-linejoin="round"/></svg></div><div class="help-demo-toast" id="helpToast" role="status"></div><div class="help-key-hint" id="helpKeyHint"></div></div><div class="help-player-controls"><button class="help-player-button" id="helpPlay" type="button">Пауза</button><input class="help-seek" id="helpSeek" type="range" min="0" max="31200" step="100" value="0" aria-label="Перемотка демонстрации"><span class="help-player-time" id="helpTime">00:00 / 00:31</span><button class="help-restart" id="helpRestart" type="button" aria-label="Начать сначала">↻</button></div><div class="help-video-footnote">Учебная анимация интерфейса. Никакие реальные ответы не отправляются.</div></section><section class="help-caption-panel"><div class="help-caption-number" id="helpStepNumber">ШАГ 1 ИЗ 6</div><div><h2 id="helpStepTitle">Откройте тему с нужной должностью</h2><p id="helpStepText">Перейдите в раздел с заявлениями и откройте тему той роли, на которую собираетесь подать заявление.</p></div></section><section class="help-steps-section"><h2>Этапы подачи заявления</h2><div class="help-step-grid"><article class="help-step-card"><span>01</span><h3>Откройте тему</h3><p>Выберите тему с названием нужной роли.</p></article><article class="help-step-card"><span>02</span><h3>Скопируйте форму</h3><p>Выделите весь шаблон и скопируйте его.</p></article><article class="help-step-card"><span>03</span><h3>Вставьте в ответ</h3><p>Нажмите на поле ответа и вставьте скопированный текст.</p></article><article class="help-step-card"><span>04</span><h3>Заполните пункты</h3><p>Ответьте на каждый вопрос, сохраняя порядок формы.</p></article><article class="help-step-card"><span>05</span><h3>Отправьте заявление</h3><p>Проверьте текст и нажмите кнопку отправки ответа.</p></article></div></section><div class="help-mobile-note"><span class="help-mobile-note-mark">i</span><p><strong>С телефона:</strong> удерживайте палец на тексте формы, выделите весь шаблон и нажмите «Копировать». Затем удерживайте палец в поле ответа и выберите «Вставить».</p></div></section>');

 const scene=$('#helpScene');
 const cursor=$('#helpCursor');
 const toast=$('#helpToast');
 const keyHint=$('#helpKeyHint');
 const title=$('#helpStepTitle');
 const description=$('#helpStepText');
 const number=$('#helpStepNumber');
 const playButton=$('#helpPlay');
 const seek=$('#helpSeek');
 const timeLabel=$('#helpTime');
 const progressFill=$('#helpProgressFill');
 let currentStep=-1;
 let elapsed=0;
 let playing=false;
 let timer=null;
 let typingTimer=null;
 const stepDuration=5200;
 const totalDuration=stepDuration*stepInfo.length;
 seek.max=String(totalDuration);

 function sourceScene(selected,menu){
  return '<div class="help-demo-topic-head"><span class="help-demo-label">ТЕМА · ЗАЯВЛЕНИЯ</span><h3>Заявление на должность «Младший Модератор»</h3><p>Ознакомьтесь с формой ниже и скопируйте её для ответа.</p></div><div class="help-demo-post"><div class="help-demo-post-title">Форма подачи:</div><div class="help-demo-template '+(selected?'is-selected':'')+'">'+exampleHtml+'</div>'+(menu?'<div class="help-copy-menu"><span class="help-copy-menu-icon">▢</span><span>Копировать</span><kbd>Ctrl + C</kbd></div>':'')+'</div><div class="help-demo-reply-hint">Поле для ответа находится ниже в этой теме.</div>';
 }
 function editorScene(text,complete){
  return '<div class="help-demo-topic-head"><span class="help-demo-label">ТЕМА · НОВЫЙ ОТВЕТ</span><h3>Ваш ответ</h3><p>Вставьте шаблон и заполните его.</p></div><div class="help-demo-editor-card"><div class="help-demo-editor-label">Сообщение</div><div class="help-demo-textarea '+(complete?'is-filled':'')+'" id="helpTypedText">'+(text?esc(text).replace(/\\n/g,'<br>'):'Нажмите сюда и вставьте скопированную форму…')+'</div><div class="help-demo-editor-footer"><span>Ответ будет опубликован в этой теме</span><span class="help-demo-counter">Текстовый ответ</span></div><div class="help-demo-submit-row">'+(complete?'<span class="help-demo-ready">✓ Форма заполнена</span>':'<span class="help-demo-ready is-muted">Ожидает заполнения</span>')+'<button class="help-demo-submit" type="button">Отправить ответ</button></div></div>';
 }
 function setCursor(x,y,click){
  cursor.classList.remove('is-clicking');
  cursor.style.left=x+'%';
  cursor.style.top=y+'%';
  if(click)setTimeout(()=>{if(currentStep>=0)cursor.classList.add('is-clicking')},1150);
 }
 function showToast(message){
  toast.textContent=message;
  toast.classList.add('is-visible');
 }
 function hideOverlays(){
  toast.classList.remove('is-visible');
  keyHint.classList.remove('is-visible');
  cursor.classList.remove('is-clicking');
  if(typingTimer){clearInterval(typingTimer);typingTimer=null}
 }
 function setScene(index){
  currentStep=index;
  hideOverlays();
  title.textContent=stepInfo[index][0];
  description.textContent=stepInfo[index][1];
  number.textContent='ШАГ '+(index+1)+' ИЗ '+stepInfo.length;
  if(index<=2)scene.innerHTML=sourceScene(index>=1,index>=2);
  else if(index===3)scene.innerHTML=editorScene('',false);
  else scene.innerHTML=editorScene(completed,index===5);

  const positions=[[48,57],[50,58],[71,51],[57,76],[58,74],[83,87]];
  setCursor(positions[index][0],positions[index][1],index===2||index===5);

  if(index===1){
   setTimeout(()=>{if(currentStep===1)scene.querySelector('.help-demo-template')?.classList.add('is-selecting')},650);
  }
  if(index===2){
   setTimeout(()=>{if(currentStep===2)showToast('Форма скопирована')},2300);
   setTimeout(()=>{if(currentStep===2){keyHint.textContent='CTRL  +  C';keyHint.classList.add('is-visible')}},900);
  }
  if(index===3){
   setTimeout(()=>{if(currentStep===3)showToast('Нажмите в поле ответа')},1250);
  }
  if(index===4){
   keyHint.textContent='CTRL  +  V';
   keyHint.classList.add('is-visible');
   const target=$('#helpTypedText');
   let count=0;
   typingTimer=setInterval(()=>{
    if(currentStep!==4||!target){clearInterval(typingTimer);typingTimer=null;return}
    count=Math.min(completed.length,count+2);
    target.innerHTML=esc(completed.slice(0,count)).replace(/\\n/g,'<br>');
    if(count>=completed.length){clearInterval(typingTimer);typingTimer=null}
   },34);
  }
  if(index===5){
   setTimeout(()=>{if(currentStep===5)showToast('Ответ отправлен · демонстрация')},2300);
  }
 }
 function formatTime(ms){
  const seconds=Math.floor(ms/1000);
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
 }
 function updatePlayer(){
  seek.value=String(elapsed);
  timeLabel.textContent=formatTime(elapsed)+' / '+formatTime(totalDuration);
  seek.style.setProperty('--help-progress',(elapsed/totalDuration*100)+'%');
 }
 function pause(){
  playing=false;
  if(timer){clearInterval(timer);timer=null}
  playButton.textContent=elapsed>=totalDuration?'Повторить':'Продолжить';
 }
 function play(){
  if(playing)return;
  if(elapsed>=totalDuration){elapsed=0;setScene(0)}
  playing=true;
  playButton.textContent='Пауза';
  timer=setInterval(()=>{
   elapsed=Math.min(totalDuration,elapsed+100);
   const next=Math.min(stepInfo.length-1,Math.floor(elapsed/stepDuration));
   if(next!==currentStep)setScene(next);
   updatePlayer();
   if(elapsed>=totalDuration)pause();
  },100);
 }
 playButton.addEventListener('click',()=>{if(playing)pause();else play()});
 $('#helpRestart').addEventListener('click',()=>{pause();elapsed=0;setScene(0);updatePlayer();play()});
 seek.addEventListener('input',()=>{
  pause();
  elapsed=Math.max(0,Math.min(totalDuration,Number(seek.value)||0));
  const next=Math.min(stepInfo.length-1,Math.floor(elapsed/stepDuration));
  if(next!==currentStep)setScene(next);
  updatePlayer();
 });
 setScene(0);
 updatePlayer();
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(play,450);
}

async function refresh(){
 const accountPromise=api('/api/me');
 const merged={users:[],categories:[],topics:[],replyMinRole:'user'};
 const allReplies=[];
 const resources={
  users:{offset:0,offsetParam:'usersOffset',skipParam:'skipUsers'},
  categories:{offset:0,offsetParam:'categoriesOffset',skipParam:'skipCategories'},
  topics:{offset:0,offsetParam:'topicsOffset',skipParam:'skipTopics'},
  replies:{offset:0,offsetParam:'repliesOffset',skipParam:'skipReplies'}
 };

 let finished=false;
 for(let page=0;page<10000;page++){
  const query=new URLSearchParams();
  for(const [name,state] of Object.entries(resources)){
   if(state.offset===null)query.set(state.skipParam,'1');
   else query.set(state.offsetParam,String(state.offset));
  }
  const state=await api('/api/state?'+query.toString());
  if(page===0)merged.replyMinRole=state.replyMinRole||'user';

  for(const name of ['users','categories','topics','replies']){
   const rows=Array.isArray(state[name])?state[name]:[];
   if(name==='replies')allReplies.push(...rows);
   else merged[name].push(...rows);
   if(state.pagination?.[name]?.hasMore){
    if(rows.length===0)throw new Error('Сервер вернул пустую страницу с признаком продолжения.');
    resources[name].offset+=rows.length;
   }else{
    resources[name].offset=null;
   }
  }

  finished=Object.values(resources).every(resource=>resource.offset===null);
  if(finished)break;
 }
 if(!finished)throw new Error('Слишком много страниц данных. Обратитесь к администратору форума.');

 const topicsById=new Map(merged.topics.map(topic=>{
  topic.replies=[];
  return [topic.id,topic];
 }));
 for(const reply of allReplies){
  const topic=topicsById.get(reply.topicId);
  if(topic)topic.replies.push({
   id:reply.id,authorId:reply.authorId,author:reply.author,body:reply.body,
   replyToId:reply.replyToId||null,replyToAuthor:reply.replyToAuthor||null,replyToBody:reply.replyToBody||null,
   media:reply.media||[],created:reply.created
  });
 }
 const account=await accountPromise;
 db=merged;
 me=account.user;
}
async function boot(){
 try{
  await refresh();
  const page=location.pathname.split('/').pop()||'index.html';
  if(page==='forum.html')forum();
  else if(page==='topic.html')topicPage();
  else if(page==='members.html')members();
  else if(page==='login.html')login();
  else if(page==='create-topic.html')createTopic();
  else if(page==='owner.html')owner();
  else if(page==='admin.html')admin();
  else if(page==='help.html')help();
  else if(page==='account.html')account();
  else if(page==='profile.html')profile();
  else home();
 }catch(error){
  document.body.innerHTML='<main class="wrap content"><section class="panel"><h1 class="page-title">Не удалось подключиться к серверу</h1><p class="page-lead">'+esc(error.message)+'</p><button class="primary" id="retryConnection" type="button">Повторить</button></section></main>';
  document.querySelector('#retryConnection')?.addEventListener('click',()=>location.reload());
 }
}
boot();
})();
}
