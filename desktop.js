const $ = selector => document.querySelector(selector);
document.body.innerHTML = `
  <nav class="desktop" aria-label="Desktop">${nav}</nav>
  <main id="workspace"></main>
  <nav class="popup raised" id="launcher" hidden>${nav}<button data-contact>${icon('mail')}Contact Me</button><button id="resetIcons">Arrange icons</button></nav>
  <div class="taskbar">
    <button class="raised" id="start"><i>✦</i>Start</button>
    <button class="raised" data-menu="launcher" aria-label="All pages" title="All pages">▲</button>
    <div id="tasks" aria-label="Open windows"></div>
    <button class="raised gravity-toggle" title="Gravity spinner" aria-label="Gravity spinner"><span>🪐</span>Gravity</button>
    <div class="clock">
      <button id="sound" title="Play music" aria-label="Play music">
        <span class="levels" aria-hidden="true"><b></b><b></b><b></b><b></b></span>
        <svg width="21" height="20" viewBox="0 0 21 20" aria-hidden="true">
          <path d="M1 7h4l6-5v16l-6-5H1z" fill="#ffda38" stroke="black" stroke-width="1.5"/>
          <path class="waves" d="M14 6q4 4 0 8M17 3q6 7 0 14" fill="none" stroke="#151547" stroke-width="1.5"/>
          <path class="mute" d="M13 6l7 8m-7 0 7-8" stroke="#b00" stroke-width="2"/>
        </svg>
      </button><time></time>
    </div>
  </div>
  <dialog class="raised"><form method="dialog"><div class="bar"><strong></strong><button class="raised" aria-label="Close dialog">×</button></div><article></article></form></dialog>`;

const workspace = $('#workspace');
const windows = new Map();
let activeWindow;
let layer = 0;
const initial = document.body.dataset.page;

function openPage(page, hash=''){
  const project = page==='case' && (projects.find(item=>item.id===hash.slice(1)) || projects[0]);
  const key = project ? 'case-'+project.id : page;
  if(windows.has(key)){
    const existing=windows.get(key);
    activate(existing);
    return existing;
  }

  const title = project ? project.title : pages[page];
  const label = page==='home' ? 'Portfolio.exe' : title;
  const image = project
    ? `<span aria-hidden="true" class="project-icon project-${project.id}">${project.title[0]}</span>`
    : icon(page);
  const frame = document.createElement('section');
  frame.className='window raised';
  frame.dataset.page=page;
  frame.dataset.key=key;
  frame.setAttribute('aria-label', title);
  frame.innerHTML=`
    <div class="bar">${image}<strong>${page==='home'?profile.name+' - ':''}${label}</strong>
      <button aria-label="Split view" title="Split view" class="raised split">◫</button>
      <button aria-label="Minimize" class="raised min">_</button>
      <button aria-label="Maximize" class="raised max">□</button>
      <button aria-label="Close" class="raised close">×</button>
    </div>
    <div class="menu">
      <button data-menu="file"><u>F</u>ile</button><button data-menu="view"><u>V</u>iew</button><button data-menu="help"><u>H</u>elp</button>
      <div class="file popup raised" hidden><a href="resume.html">Open resume</a><button data-contact>Contact Me</button><button class="exit">Close window</button></div>
      <nav class="view popup raised" hidden>${nav}</nav>
      <div class="help popup raised" hidden><button class="info">About Portfolio.exe</button></div>
    </div>
    <div class="pane ${page==='home'?'':'inner'}">${content(page,project)}</div>
    <footer><span>${title}</span><span>Portfolio v2.0</span></footer>`;
  workspace.append(frame);
  const task = document.createElement('button');
  task.className='task raised';
  task.innerHTML=image+'<span>'+label+'</span>';
  task.title=label;
  task.setAttribute('aria-label',label);
  const tab=document.createElement('div');
  tab.className='tab';
  const cut=document.createElement('button');
  cut.className='cut raised';
  cut.textContent='×';
  cut.title='Close '+label;
  cut.setAttribute('aria-label',cut.title);
  tab.append(task,cut);
  $('#tasks').append(tab);
  const entry = {frame, task, title};
  cut.onclick=()=>dismiss(entry,true);
  task.onclick=()=>activeWindow===entry && !document.body.classList.contains('peek') ? dismiss(entry) : activate(entry);
  frame.querySelector('.split').onclick=()=>chooseSplit(entry);
  frame.querySelector('.min').onclick=()=>dismiss(entry);
  for(const button of frame.querySelectorAll('.close,.exit')) button.onclick=()=>dismiss(entry,true);
  frame.querySelector('.max').onclick=()=>maximize(frame);
  frame.onpointerdown=()=>activate(entry);
  frame.onfocusin=()=>activate(entry);
  enableDrag(frame);
  if(page!=='home'){
    const room = workspace.clientHeight-frame.offsetHeight;
    const y = room/2 + (windows.size%3-1)*24;
    position(frame,(workspace.clientWidth-frame.offsetWidth)/2 + (windows.size%3-1)*38,
      y);
  }
  windows.set(key,entry);
  activate(entry);
  return entry;
}

// Keep dormant pages mounted so their scroll positions and controls survive.
let pair=[];
function activate(entry){
  if(pair.length && !pair.includes(entry)) endSplit();
  document.body.classList.remove('peek');
  if(activeWindow===entry) return;
  if(activeWindow){
    activeWindow.frame.classList.remove('active');
    activeWindow.task.setAttribute('aria-pressed','false');
  }
  activeWindow=entry;
  document.title=(entry?.title || 'Desktop')+' | '+profile.name;
  if(!entry) return;
  const {frame,task}=entry;
  frame.hidden=false;
  if(!pair.length && frame.style.left && !frame.classList.contains("full")) position(frame,frame.offsetLeft,frame.offsetTop);
  frame.classList.add('active');
  frame.style.zIndex=++layer;
  task.setAttribute('aria-pressed','true');
  task.parentElement.scrollIntoView({block:'nearest',inline:'nearest'});
}

function dismiss(entry, close=false){
  if(pair.includes(entry)) endSplit();
  const {frame,task}=entry;
  if(close){
    windows.delete(frame.dataset.key);
    frame.remove();
    task.parentElement.remove();
  } else {
    frame.hidden=true;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      task.animate([{filter:'brightness(1.4)'},{filter:'none'}],300);
    }
  }
  const visible=[...windows.values()].filter(item=>!item.frame.hidden);
  activate(visible.sort((a,b)=>b.frame.style.zIndex-a.frame.style.zIndex)[0],true);
  if(!close) task.parentElement.scrollIntoView({block:'nearest',inline:'nearest'});
}

function maximize(frame){
  if(pair.length) endSplit();
  const full=frame.classList.toggle('full');
  const button=frame.querySelector('.max');
  button.setAttribute('aria-label',full?'Restore':'Maximize');
  button.textContent=full?'❐':'□';
  if(!full) position(frame,frame.offsetLeft,frame.offsetTop);
}

function position(frame,x,y){
  frame.style.left=Math.max(0,Math.min(workspace.clientWidth-frame.offsetWidth,x))+'px';
  frame.style.top=Math.max(0,Math.min(workspace.clientHeight-frame.offsetHeight,y))+'px';
  frame.style.transform='none';
}

function enableDrag(frame){
  const bar=frame.querySelector('.bar');
  let origin;
  bar.ondblclick=e=>{if(!e.target.closest('button')) maximize(frame)};
  bar.onpointerdown=e=>{
    if(pair.length || e.button!==0 || !e.isPrimary || e.target.closest('button') || frame.classList.contains('full')) return;
    const rect=frame.getBoundingClientRect();
    origin={x:e.clientX-rect.left,y:e.clientY-rect.top};
    bar.setPointerCapture(e.pointerId);
    hideMenus();
  };
  bar.onpointermove=e=>{
    if(origin && bar.hasPointerCapture(e.pointerId)){
      position(frame,e.clientX-origin.x,e.clientY-origin.y);
    }
  };
  bar.onlostpointercapture=()=>{origin=null};
}
window.addEventListener('resize',()=>{
  for(const {frame} of windows.values()){
    if(!pair.length && !frame.hidden && !frame.classList.contains('full') && frame.style.left)
      position(frame,frame.offsetLeft,frame.offsetTop);
  }
});

function hideMenus(){
  document.querySelectorAll('.popup').forEach(menu=>menu.hidden=true);
  document.querySelectorAll('[data-menu]').forEach(button=>button.setAttribute('aria-expanded','false'));
}
function showDialog(contactMode){
  $('dialog strong').textContent=contactMode?'Contact Me':'About Portfolio.exe';
  $('article').innerHTML=!contactMode ? `<h2>Portfolio.exe v2.0</h2>
    <p>Drag a title bar to move a window. Double-click it to maximize or restore. Use Start for my story and ▲ for all pages. Click ◫ to put two pages side by side. Drag their divider to resize them.</p>
    <p>Click the speaker to mute or unmute “Afterglow ’85”, an original synth loop.</p>` :
    profile.email ? `<p><a href="mailto:${profile.email}">${profile.email}</a></p><button type="button" class="raised" id="copy">Copy email</button>` :
    '<p>Contact details are coming soon.</p>';
  $('dialog').showModal();
  if($('#copy')) $('#copy').onclick=async event=>{
    const button=event.target;
    try{await navigator.clipboard.writeText(profile.email);button.textContent='Copied!'}
    catch{button.textContent='Select the address above to copy'}
  };
}

document.addEventListener('click',event=>{
  const target=event.target;
  const trigger=target.closest('[data-menu]');
  const menu=trigger && (trigger.dataset.menu==='launcher' ? $('#launcher') : trigger.parentElement.querySelector('.'+trigger.dataset.menu));
  const open=menu?.hidden;
  hideMenus();
  if(open){menu.hidden=false;trigger.setAttribute('aria-expanded','true')}
  const link=target.closest('a');
  if(link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey){
    const path=link.pathname.split('/').pop();
    const page=[...Object.keys(pages),'case'].find(id=>url(id)===path);
    if(page && link.origin===location.origin){
      event.preventDefault();
      if(target.closest('#deck')) $('#deck').close();
      openPage(page,link.hash);
    }
  }
  if(target.closest('[data-contact],.info')) showDialog(!!target.closest('[data-contact]'));
  if(target.closest('.print')) window.print();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenus()});
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
clock();
setInterval(clock,10000);
openPage(initial,location.hash);
if(initial==='case') window.onhashchange=()=>openPage(initial,location.hash);
const arrangeDesktop=setupDesktopIcons();
setupDeck();
showBoot();
setupMusic($('#sound'));

function setupDesktopIcons(){
  const icons=[...document.querySelectorAll('.desktop a')];
  const storageKey='portfolio-icons-v1';
  let saved={};
  try{saved=JSON.parse(localStorage.getItem(storageKey)) || {}}catch{}
  const clamp=(n,max)=>Math.max(0,Math.min(n,max));
  function place(link,x,y){
    link.style.left=clamp(x,workspace.clientWidth-link.offsetWidth)+'px';
    link.style.top=clamp(y,workspace.clientHeight-link.offsetHeight)+'px';
  }
  function arrange(){
    const h=workspace.clientHeight;
    const rows=Math.max(1,Math.min(icons.length,Math.floor((h-16)/86)));
    const step=Math.min(104,(h-16)/rows);
    icons.forEach((link,i)=>{
      const pos=saved[link.dataset.page];
      place(link,pos ? pos.x*(workspace.clientWidth-link.offsetWidth) : 14+Math.floor(i/rows)*104,
        pos ? pos.y*(h-link.offsetHeight) : 10+i%rows*step);
    });
  }
  for(const link of icons){
    link.draggable=false;
    let drag,moved=false;
    link.onpointerdown=e=>{
      if(e.button!==0 || !e.isPrimary || document.body.classList.contains("peek")) return;
      moved=false;
      drag={x:e.clientX,y:e.clientY,left:link.offsetLeft,top:link.offsetTop};
      link.setPointerCapture(e.pointerId);
    };
    link.onpointermove=e=>{
      if(!drag || !link.hasPointerCapture(e.pointerId)) return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!moved && Math.hypot(dx,dy)<5) return;
      moved=true;
      link.classList.add('moving');
      place(link,drag.left+dx,drag.top+dy);
    };
    link.onlostpointercapture=()=>{
      drag=null;
      link.classList.remove('moving');
      if(!moved) return;
      saved[link.dataset.page]={
        x:link.offsetLeft/Math.max(1,workspace.clientWidth-link.offsetWidth),
        y:link.offsetTop/Math.max(1,workspace.clientHeight-link.offsetHeight)
      };
      try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
    };
    link.onclick=e=>{
      if(moved && e.detail){e.preventDefault();e.stopPropagation()}
    };
  }
  arrange();
  window.addEventListener('resize',arrange);
  $('#resetIcons').onclick=()=>{saved={};arrange();try{localStorage.removeItem(storageKey)}catch{}};
  return arrange;
}

function setupDeck(){
  const deck=document.createElement('dialog');
  deck.id='deck';
  deck.className='raised';
  deck.setAttribute('aria-label','Introducing '+profile.name);
  deck.innerHTML=`<div class="bar">${icon('about')}<strong>${profile.name} · Intro.ppt</strong>
    <button class="raised" aria-label="Close presentation">×</button></div>
    <div class="slide" aria-live="polite"></div>
    <div class="controls"><button class="raised prev">← Back</button>
    <span></span><button class="raised next">Next →</button></div>`;
  document.body.append(deck);
  let index=0;
  const prev=deck.querySelector('.prev'), next=deck.querySelector('.next');
  function render(i){
    index=i;
    const {topic,heading,text,image,link}=introSlides[i];
    const panel=deck.querySelector('.slide');
    panel.innerHTML=`<div><small>${topic}</small><h1>${heading}</h1><p>${text}</p>
      ${link ? `<a href="${url(link)}">${pages[link]} →</a>` : ''}</div>
      <img src="assets/${image}" alt="">`;
    panel.scrollTop=0;
    deck.querySelector('.controls span').textContent=(i+1)+' / '+introSlides.length;
    prev.disabled=!i;
    next.textContent=i===introSlides.length-1?'Finish ✓':'Next →';
  }
  prev.onclick=()=>render(index-1);
  next.onclick=()=>index===introSlides.length-1?deck.close():render(index+1);
  deck.querySelector('.bar button').onclick=()=>deck.close();
  deck.onkeydown=e=>{
    if(e.key==='ArrowRight') next.click();
    if(e.key==='ArrowLeft') prev.click();
  };
  $('#start').onclick=()=>{render(0);deck.showModal();next.focus()};
}

function showBoot(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const boot=document.createElement('dialog');
  boot.id='boot';
  boot.setAttribute('aria-label','Starting portfolio');
  boot.innerHTML=`<div class="splash">
    <img src="assets/computer.png" alt="">
    <h1>${profile.name}</h1>
    <div class="edition">Portfolio <b>95</b></div>
    <div class="loading" role="progressbar" aria-label="Starting desktop"><div></div></div>
    <div class="bootrow"><span>Starting desktop…</span><button class="raised">Skip ›</button></div>
  </div>`;
  document.body.append(boot);
  const timer=setTimeout(()=>boot.close(),2900);
  boot.onclose=()=>{clearTimeout(timer);boot.remove()};
  boot.querySelector('button').onclick=()=>boot.close();
  boot.showModal();
}
