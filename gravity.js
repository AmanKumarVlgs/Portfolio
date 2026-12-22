// Stylized relative gravity, palette and speed for each destination.
const worlds=[
  ['Mercury',.38,'#a7998e','#483b3a'],
  ['Venus',.9,'#f3ba60','#814026'],
  ['Earth',1,'#429af9','#124986'],
  ['Mars',.38,'#ef7545','#84292c'],
  ['Jupiter',2.53,'#e3aa7d','#703241'],
  ['Saturn',1.07,'#efcc89','#684d86'],
  ['Uranus',.89,'#70e1dd','#106576'],
  ['Neptune',1.14,'#426bfc','#292477'],
  ['Moon',.165,'#d7daec','#40466a'],
  ['Sun',28,'#ffbc30','#a3270a']
];
document.body.insertAdjacentHTML('beforeend',`
  <canvas id="space" aria-hidden="true" hidden></canvas>
  <section class="raised" id="gravity" aria-label="Gravity spinner" hidden>
    <div class="bar"><strong>Gravity.exe</strong><button class="raised" aria-label="Close gravity">×</button></div>
    <div class="dial">
      <button class="raised" aria-label="Previous planet">◀</button>
      <select aria-label="Select a world">${worlds.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select>
      <button class="raised" aria-label="Next planet">▶</button>
      <button class="raised spin">Spin!</button><button class="raised reset">Reset</button>
    </div>
    <div class="readout" aria-live="polite"></div>
  </section>`);
const gravity=$('#gravity'), selector=$('#gravity select'), space=$('#space');
const graphics=space.getContext('2d');
const shortcuts=[...document.querySelectorAll('.desktop a')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let world, started, lastTime, animation, spinning, bodies=[], sparks=[];
let sky=document.createElement('canvas');
selector.value='5';

// Draw a small pixel-art sky once per selection, then composite the moving sparks.
function paintSky(){
  const [name,,light,dark]=world;
  const width=sky.width=space.width=Math.ceil(innerWidth/2);
  const height=sky.height=space.height=Math.ceil(workspace.clientHeight/2);
  const c=sky.getContext('2d');
  const x=width/2,y=height*.4,r=Math.min(width*.22,height*.235);
  const bg=c.createRadialGradient(x,y,0,x,y,Math.max(width,height)*.68);
  bg.addColorStop(0,light);bg.addColorStop(.33,dark);bg.addColorStop(1,'#090825');
  c.fillStyle=bg;c.fillRect(0,0,width,height);
  let seed=721;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<width*height/490;i++){
    const a=Math.floor(random()*width),b=Math.floor(random()*height);
    c.fillStyle=i%4?'#ffffff88':'white';c.fillRect(a,b,1,1);
    if(i%21===0){c.fillRect(a-2,b,5,1);c.fillRect(a,b-2,1,5)}
  }
  c.translate(x,y);
  function ring(start){
    c.save();c.rotate(-.29);
    for(let i=0;i<19;i++){
      c.strokeStyle=i%3===0?'#ffe8ac':'#c79259';
      if(i===12 || i===13) continue;
      c.lineWidth=r*.03;c.beginPath();
      c.ellipse(0,0,r*(1.28+i*.025),r*(.28+i*.005),0,start,start+Math.PI);
      c.stroke();
    }
    c.restore();
  }
  if(name==='Saturn') ring(Math.PI);
  c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
  c.fillStyle=light;c.fillRect(-r,-r,2*r,2*r);
  if(['Jupiter','Saturn','Uranus','Neptune','Venus'].includes(name)){
    c.rotate(name==='Uranus'?1.3:.1);
    for(let i=-r;i<r;i+=r*.07){
      c.fillStyle=random()>.5?'#fff8db44':'#47214644';
      c.fillRect(-r,i,2*r,r*(.03+random()*.12));
    }
    if(name==='Jupiter'){c.fillStyle='#bc4e30';c.beginPath();c.ellipse(r*.33,r*.37,r*.25,r*.115,0,0,7);c.fill()}
  }else{
    for(let i=0;i<520;i++){
      const a=(random()*2-1)*r,b=(random()*2-1)*r;
      if(name==='Earth'){
        const field=Math.sin(a/r*7)+Math.cos(b/r*8+a/r*2)+Math.sin((a+b)/r*5);
        c.fillStyle=field>.4?'#7cca73':i%7?'#146bd533':'#fff9';
        c.fillRect(a,b,r*.15,r*.09);
      }else{
        c.fillStyle=name==='Sun'?(i%2?'#fff54788':'#ff640477'):'#271c391f';
        c.beginPath();c.arc(a,b,r*random()*.115,0,7);c.fill();
      }
    }
  }
  const shade=c.createRadialGradient(-r*.43,-r*.46,r*.2,0,0,r);
  shade.addColorStop(0,'#ffffff33');shade.addColorStop(.55,'#0000');
  shade.addColorStop(1,name==='Sun'?'#ff5400':'#060728ba');
  c.fillStyle=shade;c.fillRect(-r,-r,2*r,2*r);c.restore();
  if(name==='Saturn') ring(0);
  graphics.drawImage(sky,0,0);
}
function stopGravity(){
  clearInterval(spinning);
  cancelAnimationFrame(animation);
  world=null;
  space.hidden=true;
  gravity.hidden=true;
  document.body.classList.remove('peek','solar');
  for(const link of shortcuts){link.style.removeProperty('transform');link.style.removeProperty('translate')}
  arrangeDesktop();
}
function launch(index){
  cancelAnimationFrame(animation);
  clearInterval(spinning);
  selector.value=String(index);
  world=worlds[index];
  const [name,g]=world;
  const sun=name==='Sun', moon=name==='Moon';
  gravity.hidden=space.hidden=false;
  document.body.classList.add('peek');
  document.body.classList.toggle('solar',sun);
  $('.readout').textContent=name+' · '+g+' g  /  '+(sun?'Solar blast':moon?'Low-gravity bounce':'Free float');
  paintSky();
  const w=workspace.clientWidth,h=workspace.clientHeight;
  const arena=Math.max(1,h-gravity.offsetHeight-114);
  sparks=[];
  bodies=shortcuts.map((link,i)=>{
    const angle=i*Math.PI*2/shortcuts.length-.5;
    const x=sun?w/2-50:moon?(w-100)*i/(shortcuts.length-1):(w-100)*(.5+.39*Math.cos(angle));
    const y=sun?h*.4-39:moon?i*9:arena*(.5+.48*Math.sin(angle));
    return {link,x,y,vx:sun?Math.cos(angle)*w*1.7:moon?15*(i%2?-1:1):-Math.sin(angle)*95,
      vy:sun?Math.sin(angle)*h*1.9:moon?600:Math.cos(angle)*95,angle};
  });
  started=lastTime=performance.now();
  if(reduced.matches) return;
  if(sun){
    space.animate([{filter:'brightness(1)'},{filter:'brightness(1.65)'},{filter:'brightness(1)'}],850);
    for(let i=0;i<170;i++){
      const a=Math.random()*Math.PI*2,v=70+Math.random()*540;
      sparks.push({x:w/4,y:h*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:1+Math.random()});
    }
  }
  animation=requestAnimationFrame(simulate);
}
function simulate(now){
  const dt=Math.min(.04,(now-lastTime)/1000),age=(now-started)/1000;
  lastTime=now;
  const [name,g]=world,sun=name==='Sun',moon=name==='Moon';
  const w=workspace.clientWidth,h=workspace.clientHeight;
  const limitY=Math.max(1,h-gravity.offsetHeight-29-85);
  const limitX=Math.max(1,w-100);
  if(sun) graphics.drawImage(sky,0,0);
  // Separate approaching shortcuts and exchange their normal velocities.
  if(!sun || age>.45){
    for(let i=0;i<bodies.length;i++) for(const other of bodies.slice(i+1)){
      const b=bodies[i],dx=b.x-other.x,dy=b.y-other.y;
      const d=Math.hypot(dx,dy);
      if(!d || d>=98) continue;
      const nx=dx/d,ny=dy/d,overlap=(98-d)*.5;
      const speed=Math.min(0,(b.vx-other.vx)*nx+(b.vy-other.vy)*ny);
      b.x+=nx*overlap;b.y+=ny*overlap;
      other.x-=nx*overlap;other.y-=ny*overlap;
      b.vx-=nx*speed;b.vy-=ny*speed;
      other.vx+=nx*speed;other.vy+=ny*speed;
    }
  }
  for(const b of bodies){
    const {link}=b;
    if(link.matches(':hover,:focus-visible') && age>.8) continue;
    if(moon) b.vy+=dt*(age<.55?900:175);
    else if(sun){
      const damp=Math.exp(-dt*(age<1?2.6:.4));
      b.vx*=damp;b.vy*=damp;
      b.vy+=dt*90*Math.sin(age*2+b.angle);
      b.vx+=dt*80*Math.cos(age*1.6+b.angle);
      for(let i=0;i<2;i++)sparks.push({x:b.x/2+25+Math.random()*14-7,y:b.y/2+17,
        vx:Math.random()*24-12,vy:-30-Math.random()*40,t:.25+Math.random()*.32});
    }else{
      const dx=w/2-50-b.x,dy=limitY/2-b.y;
      const distance=Math.hypot(dx,dy)||1;
      const force=120*g*Math.tanh((distance-Math.min(w,h)*.26)/95);
      b.vx+=(force*dx/distance-30*dy/distance)*dt;
      b.vy+=(force*dy/distance+30*dx/distance)*dt;
      const cap=Math.min(1,(80+95*Math.sqrt(g))/(Math.hypot(b.vx,b.vy)||1));
      b.vx*=cap;b.vy*=cap;
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<0 || b.x>limitX){
      b.vx=(b.x<0?1:-1)*Math.abs(b.vx);
      b.x=Math.max(0,Math.min(limitX,b.x));
    }
    if(b.y<0 || b.y>limitY){
      b.vy=b.y<0?Math.abs(b.vy):moon?-Math.sqrt(2*175*limitY*(.4+.35*Math.abs(Math.cos(b.angle)))):-Math.abs(b.vy);
      b.y=Math.max(0,Math.min(limitY,b.y));
    }
    link.style.translate=(b.x-link.offsetLeft)+'px '+(b.y-link.offsetTop)+'px';
  }
  if(sun){
    sparks=sparks.filter(p=>p.t>0);
    for(const p of sparks){
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;
      graphics.fillStyle=p.t<.15?'#ff3e0c':p.t<.32?'#ff9824':'#fff28d';
      graphics.fillRect(p.x,p.y,2,2);
    }
  }
  animation=requestAnimationFrame(simulate);
}
function cycle(step){launch((Number(selector.value)+step+worlds.length)%worlds.length)}
$('.gravity-toggle').onclick=()=>world?stopGravity():launch(Number(selector.value));
$('#gravity .bar button').onclick=stopGravity;
$('#gravity .reset').onclick=stopGravity;
selector.onchange=()=>launch(Number(selector.value));
$('.dial button:first-child').onclick=()=>cycle(-1);
$('.dial select+button').onclick=()=>cycle(1);
$('.spin').onclick=()=>{
  clearInterval(spinning);
  const target=Math.floor(Math.random()*worlds.length);
  if(reduced.matches) return launch(target);
  let ticks=0;
  spinning=setInterval(()=>{
    selector.selectedIndex=(selector.selectedIndex+1)%worlds.length;
    if(++ticks>=12) launch(target);
  },85);
};
window.addEventListener('resize',()=>{if(world) paintSky()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && world && !$('dialog[open]'))stopGravity();
});
document.addEventListener('click',e=>{
  if(world && e.target.closest('.desktop a,.task,#start,#launcher a,#resetIcons'))stopGravity();
},true);
