// Two live windows share one separator. Their free-floating bounds stay intact.
const divider=document.createElement('div');
divider.id='divider';
divider.tabIndex=0;
divider.setAttribute('role','separator');
divider.setAttribute('aria-label','Resize split view');
workspace.append(divider);
const narrow=matchMedia('(max-width:700px)');
let fraction=.5;
function resizePair(value){
  const vertical=narrow.matches;
  const length=vertical?workspace.clientHeight:workspace.clientWidth;
  const min=Math.min(.5,(vertical?180:314)/length);
  fraction=Math.min(1-min,Math.max(min,value));
  workspace.style.setProperty('--divide',fraction*100+'%');
  divider.setAttribute('aria-orientation',vertical?'horizontal':'vertical');
  divider.setAttribute('aria-valuenow',Math.round(fraction*100));
}
divider.onpointerdown=e=>divider.setPointerCapture(e.pointerId);
divider.onpointermove=e=>{
  if(divider.hasPointerCapture(e.pointerId)) resizePair(narrow.matches?
    e.clientY/workspace.clientHeight:e.clientX/workspace.clientWidth);
};
divider.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){
    e.preventDefault();
    resizePair(fraction+(['ArrowLeft','ArrowUp'].includes(e.key)?-.04:.04));
  }
};
divider.ondblclick=()=>resizePair(.5);
window.addEventListener('resize',()=>resizePair(fraction));
function endSplit(){
  for(const {frame} of pair){
    frame.removeAttribute('data-side');
    const button=frame.querySelector('.split');
    button.title='Split view';
    button.setAttribute('aria-label',button.title);
  }
  pair=[];
  workspace.classList.remove('paired');
  window.dispatchEvent(new Event('resize'));
}
function chooseSplit(entry){
  if(pair.length) return endSplit();
  const picker=$('#picker'), list=picker.querySelector('section');
  list.replaceChildren();
  const choices=new Map([...windows].map(([key,item])=>[key,item.title]));
  for(const [key,label] of Object.entries(pages)) choices.set(key,label);
  for(const item of projects) choices.set('case-'+item.id,item.title);
  choices.delete(entry.frame.dataset.key);
  for(const [key,label] of choices){
    const button=document.createElement('button');
    const project=key.startsWith('case-');
    button.innerHTML=icon(project?'work':key)+label;
    button.onclick=()=>{
      picker.close();
      const other=project?openPage('case','#'+key.slice(5)):openPage(key);
      pair=[entry,other];
      pair.forEach(({frame},i)=>{
        frame.dataset.side=i?'second':'first';
        const control=frame.querySelector('.split');
        control.title='Exit split view';
        control.setAttribute('aria-label',control.title);
      });
      workspace.classList.add('paired');
      resizePair(.5);
    };
    list.append(button);
  }
  picker.showModal();
}

document.body.insertAdjacentHTML('beforeend',`
  <dialog id="picker" class="raised"><div class="bar"><strong>Split view · Choose another page</strong><button class="raised" aria-label="Close">×</button></div><section></section></dialog>
  <nav class="popup raised" id="context" hidden>
    <button data-action="refresh">Refresh</button>
    <button data-action="arrange">Arrange icons</button><hr>
    <button data-action="gravity">Gravity spinner</button>
    <button data-action="properties">Properties</button>
  </nav>
  <dialog class="raised" id="properties">
    <div class="bar"><strong>Display Properties</strong><button class="raised" aria-label="Close">×</button></div>
    <form>
      <div class="preview"><div class="raised"><div class="bar">Portfolio.exe</div><div></div></div></div>
      <label>Wallpaper<select name="wallpaper"><option value="classic">Classic teal</option><option value="sky">Cloud nine</option><option value="sunset">Sunset grid</option><option value="night">Starfield</option><option value="plum">Plum checker</option></select></label>
      <label>Theme<select name="theme"><option value="classic">Windows 95</option><option value="violet">Lavender</option><option value="mint">Mint</option><option value="rose">Rose</option></select></label>
      <div class="settings-actions"><button class="raised" type="button">Defaults</button><button class="raised">OK</button><button type="button" class="raised">Cancel</button></div>
    </form>
  </dialog>`);
const properties=$('#properties'), form=properties.querySelector('form');
const defaults={wallpaper:'classic',theme:'classic'};
let settings={...defaults};
try{Object.assign(settings,JSON.parse(localStorage.getItem('display95')))}catch{}
function applySettings(target,values){
  target.dataset.wallpaper=values.wallpaper;
  target.dataset.theme=values.theme;
}
applySettings(document.body,settings);
function preview(){
  applySettings($('.preview'),Object.fromEntries(new FormData(form)));
}
function configure(values){
  for(const key in defaults) form.elements[key].value=values[key];
  preview();
}
form.onchange=preview;
form.onsubmit=e=>{
  e.preventDefault();
  settings=Object.fromEntries(new FormData(form));
  applySettings(document.body,settings);
  try{localStorage.setItem('display95',JSON.stringify(settings))}catch{}
  properties.close();
};
form.querySelector('button').onclick=()=>configure(defaults);
$('.settings-actions button:last-child').onclick=()=>properties.close();
for(const modal of [properties,$('#picker')]) modal.querySelector('.bar button').onclick=()=>modal.close();
const contextMenu=$('#context');
function openContext(x,y){
  hideMenus();
  contextMenu.hidden=false;
  contextMenu.style.left=Math.max(0,Math.min(x,innerWidth-contextMenu.offsetWidth))+'px';
  contextMenu.style.top=Math.max(0,Math.min(y,workspace.clientHeight-contextMenu.offsetHeight))+'px';
  contextMenu.querySelector('button').focus();
}
document.addEventListener('contextmenu',e=>{
  if(e.target.closest('.window,dialog,.taskbar,.popup,#gravity')) return;
  e.preventDefault();
  openContext(e.clientX,e.clientY);
});
function displayAction(action){
  hideMenus();
  if(action==='properties'){
    configure(settings);
    properties.showModal();
  }else if(action==='arrange') $('#resetIcons').click();
  else if(action==='gravity') $('.gravity-toggle').click();
  else if(action==='refresh'){
    arrangeDesktop();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      for(const item of document.querySelectorAll('.desktop a')) item.animate([{opacity:0},{opacity:1}],320);
  }
}
contextMenu.onclick=e=>displayAction(e.target.dataset.action);
const shortcut=document.createElement('button');
shortcut.textContent='Display Properties';
shortcut.onclick=()=>displayAction('properties');
$('#launcher').append(shortcut);
