// Afterglow ’85 — a 16-bar loop for soft synths, electric piano and bass.
function setupMusic(button){
  const Audio = window.AudioContext || window.webkitAudioContext;
  if(!Audio){button.hidden=true;return}
  const beat=60/78;
  const chords=[
    [41,57,60,64,67], [43,55,59,62,69], [40,55,59,62,64], [45,57,60,64,71],
    [38,53,57,60,64], [43,55,60,62,65], [36,55,59,62,64], [36,55,57,62,64]
  ];
  const lead=[
    [76,0,72,0,0,69,0,0], [0,71,74,0,0,0,67,0],
    [0,0,71,74,76,0,0,0], [72,0,0,0,0,0,0,0],
    [69,0,72,0,0,76,0,0], [74,0,0,0,72,0,71,0],
    [67,0,0,0,0,0,64,0], [0,0,0,0,0,0,0,0]
  ];
  let ctx, master, echo, next, bar=0, muted=false;
  function note(key, time, length, volume, wave='sine', attack=.025, detune=0){
    const osc=ctx.createOscillator();
    const env=ctx.createGain();
    osc.type=wave;
    osc.frequency.value=440*2**((key-69)/12);
    osc.detune.value=detune;
    env.gain.setValueAtTime(0,time);
    env.gain.linearRampToValueAtTime(volume,time+attack);
    env.gain.exponentialRampToValueAtTime(.0001,time+length);
    osc.connect(env).connect(master);
    if(key>60) env.connect(echo);
    osc.start(time);
    osc.stop(time+length+.02);
  }
  function schedule(){
    if(ctx.state!=='running') return;
    if(next<ctx.currentTime) next=ctx.currentTime+.04;
    while(next<ctx.currentTime+.4){
      const [root,...chord]=chords[bar%8];
      for(const key of chord){
        note(key,next,beat*8,.058,'sine',.68);
        note(key,next,beat*7,.024,'triangle',.75,-6);
      }
      note(root,next,beat*4,.16,'triangle',.08);
      note(root+12,next+2.5*beat,beat*1.7,.06);
      const arpeggio=bar<8?[0,2,3,2]:[3,1,2,0];
      arpeggio.forEach((index,i)=>note(chord[index],next+(i+.5)*beat,1.5,.055));
      lead[bar%8].forEach((key,i)=>{
        if(!key) return;
        const t=next+i*beat/2;
        note(key,t,2.1,.105,'sine',.045);
        note(key+12,t,.55,.028,'sine',.012);
      });
      bar=(bar+1)%16;
      next+=beat*4;
    }
  }
  function start(){
    if(ctx) return;
    ctx=new Audio();
    master=ctx.createGain();
    master.gain.value=.32;
    master.connect(ctx.destination);
    echo=ctx.createDelay();
    echo.delayTime.value=beat*.75;
    const feedback=ctx.createGain();
    feedback.gain.value=.26;
    echo.connect(feedback).connect(master);
    feedback.connect(echo);
    // A short original chime resolves into the first chord of the loop.
    const opening=ctx.currentTime+.05;
    [60,67,72,76,81].forEach((key,i)=>{
      note(key,opening+i*.135,1.8,.15,'sine',.03);
      note(key+12,opening+i*.135,.65,.035,'sine',.018);
    });
    next=opening+1.55;
    ctx.onstatechange=()=>{schedule();update()};
    ctx.resume().then(schedule);
    setInterval(schedule,180);
  }
  function update(){
    const action=muted?'Unmute music':'Mute music';
    button.title=action+' · Afterglow ’85';
    button.setAttribute('aria-label',action);
    button.classList.toggle('muted',muted);
    button.classList.toggle('playing',ctx?.state==='running' && !muted);
  }
  try{muted=localStorage.getItem('music-muted')==='true'}catch{}
  // Autoplay depends on browser settings. Resume the same context on input.
  if(!muted) start();
  const unlock=()=>{if(!muted && ctx?.state==='suspended') ctx.resume()};
  document.addEventListener('keydown',unlock);
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('click',event=>{
    if(button.contains(event.target)){
      muted=!muted;
      try{localStorage.setItem('music-muted',String(muted))}catch{}
    }
    if(!muted && !ctx) start();
    if(ctx){
      if(!muted && ctx.state==='suspended') ctx.resume();
      master.gain.setTargetAtTime(muted?0:.32,ctx.currentTime,.018);
    }
    update();
  });
  update();
}
