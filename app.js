const pages = {
  home:'Home', about:'About Me', resume:'Resume', hire:'Why Hire Me',
  work:'Case Studies', timeline:'Timeline', fame:'Wall of Fame'
};
const icon = id => `<img class="icon" src="assets/${id}.${id==="fame"?"svg":"png"}" alt="">`;
const url = id => (id === 'home' ? 'index' : id) + '.html';
const stars = `<span class="orbit" aria-hidden="true">${Array.from({length:8},(_,i)=>`<span style="--n:${i}">✦</span>`).join('')}</span>`;
const nav = Object.entries(pages).map(([id,label]) =>
  `<a data-page="${id}" href="${url(id)}">${icon(id)}${id==="fame"?stars:""}${label}</a>`).join('');
const contact = `<button class="raised" data-contact>${icon('mail')}Contact Me</button>`;
const work = `<a class="raised primary" href="work.html">${icon('work')}View My Work</a>`;
const actions = `<div class="actions">${work}${contact}</div>`;
const cards = projects.map(item => `
  <a class="card" href="case.html#${item.id}">
    <img src="assets/${item.id}.svg" alt="">
    <strong>${item.title}<span>↗</span></strong>
    <small>${item.type} · ${item.platform}</small>
  </a>`).join('');

// Hand-lettered pixel greeting. Other names fall back to live text.
function greeting(){
  const name = profile.name.split(' ')[0];
  if(name !== 'Aman') return `Hi, I'm <em>${name}!</em>`;
  const glyphs = {
    H:[99,99,99,127,99,99,99],i:[3,0,3,3,3,3,3],',':[0,0,0,0,0,3,3,2,4],
    I:[63,12,12,12,12,12,63],"'":[3,3,2],m:[0,0,246,219,219,219,219],
    A:[28,54,99,99,127,99,99],a:[0,0,62,3,63,99,63],n:[0,0,126,99,99,99,99],
    '!':[3,3,3,3,3,0,3]
  };
  let x=0, pixels='';
  for (const char of "Hi, I'm Aman!"){
    if(char===' '){x+=3; continue}
    const rows=glyphs[char], width=Math.max(...rows).toString(2).length;
    rows.forEach((row,y)=>row.toString(2).padStart(width,'0').split('').forEach((bit,i)=>{
      if(bit==='1') pixels+=`<rect x="${x+i}" y="${y}" width="1" height="1" fill="${x>32?'#153ec7':'#141421'}"/>`;
    }));
    x+=width+1;
  }
  return `<svg role="img" aria-label="Hi, I'm Aman!" viewBox="0 0 ${x-1} 9" shape-rendering="crispEdges">${pixels}</svg>`;
}
function home(){
  return `<section class="hero">
    <div>${profile.available ? '<div class="available">Available for work</div>':''}
    <h1>${greeting()}</h1>
    <p>I'm a <b>${profile.role}</b> based in ${profile.location}.<br>${profile.intro}</p>
    ${actions}</div>
    <img class="computer" src="assets/computer.png" alt="Pixel art of a smiling vintage computer and a potted plant">
  </section>
  <section class="selected"><header><h2>${icon('work')}Selected Work</h2><a href="work.html">View all →</a></header>
  <div class="cards">${cards}</div></section>`;
}
function historyList(page){
  return jobs.map(([dates,company,role,description],i)=>`<section class="job">
    <small>${dates}</small><h3>${company} · ${role}</h3><p>${description}</p>
    ${page==='timeline' && projects[i] ? `<a href="case.html#${projects[i].id}">Read case study →</a>`:''}
  </section>`).join('');
}
function details(item){
  const next=projects[(projects.indexOf(item)+1)%projects.length];
  return `<a href="work.html">← All case studies</a>
    <h1>${item.title}</h1><small>${item.type} · ${item.platform} · ${item.year}</small>
    <h2>${item.goal}</h2><img class="cover" alt="${item.title} illustration" src="assets/${item.id}.svg">
    <h3>The problem</h3><p>${item.problem}</p><h3>Design process</h3><p>${item.process}</p>
    <h3>The solution</h3><p>${item.solution}</p><h3>How I’d test it</h3><p>${item.test}</p>
    <a class="raised" href="case.html#${next.id}">Next project · ${next.title} →</a>`;
}
function content(page,project){
  switch(page){
    case 'home': return home();
    case 'case': return details(project);
    case 'fame': return wallOfFame();
    case 'work': return `<h1>Case Studies</h1><div class="cards">${cards}</div>`;
    case 'timeline': return `<h1>Career Timeline</h1><div class="timeline">${historyList(page)}</div>`;
    case 'resume': return `<button class="raised print" id="print">Print / Save PDF</button>
      <h1>${profile.name}</h1><p>${profile.role} · ${profile.location} ${profile.email}</p>
      <h2>Experience</h2>${historyList(page)}<h2>Skills</h2><p>${profile.skills.join(' · ')}</p>
      <h2>Tools</h2><p>${profile.tools.join(' · ')}</p>`;
    case 'about': return `<img class="portrait" src="assets/about.png" alt=""><h1>About Me</h1>
      <h2>I'm ${profile.name}, a ${profile.role} based in ${profile.location}.</h2>
      <p>${profile.about}</p><p>${profile.interests}</p><h3>My toolkit</h3><p>${profile.tools.join(' · ')}</p>
      <div class="actions"><a class="raised" href="timeline.html">${icon('timeline')}Career Timeline</a>${contact}</div>`;
    case 'hire': return `<h1>Why Hire Me?</h1>
      ${hiringReasons}${actions}`;
  }
}

function wallOfFame(){
  return `<section class="gallery">
    <div class="trophy">${icon('fame')}${stars}</div>
    <h1>Wall of Fame</h1>
    <div class="awards">${achievements.map(item=>`
      <details>
        <summary><span class="badge">★</span>
          <span><small>${item.year} · ${item.category}</small><b>${item.title}</b></span>
        </summary>
        <p>${item.story}</p>
        ${item.project ? `<a href="case.html#${item.project}">See the work →</a>` : ''}
      </details>`).join('')}</div>
  </section>`;
}
