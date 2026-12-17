const $ = s => document.querySelector(s);
const scenes = [...document.querySelectorAll('.scene')];
let current = 'intro', audioCtx, master, musicOn = true, albumIndex = 0, playing = true, timer = null, token = 0;
const MUSIC = .14, DUCK = .04, PHOTO_MS = 7000;

// Ordem do álbum: fotos e vídeos intercalados, terminando no vídeo de parabéns.
const media = [
  {type:'image',src:'foto01.jpg',caption:'Uma lembrança que merece ficar guardada.'},
  {type:'video',src:'video01.mp4',poster:'poster01.jpg',caption:'Um registro espontâneo, do jeitinho que a vida acontece.'},
  {type:'image',src:'foto02.jpg',caption:'Mais um pedacinho dessa história.'},
  {type:'image',src:'foto06.jpg',caption:'Alguns momentos ficam com a gente.'},
  {type:'video',src:'video02.mp4',poster:'poster02.jpg',caption:'A alegria também mora nos detalhes.'},
  {type:'image',src:'foto03.jpg',caption:'Do jeitinho que você é.'},
  {type:'video',src:'video03.mp4',poster:'poster03.jpg',caption:'Que venham muitos outros momentos bons.'},
  {type:'image',src:'foto05.jpg',caption:'E essa coleção de lembranças continua crescendo.'},
  {type:'image',src:'foto04.jpg',caption:'Um dia especial merece ser lembrado.'},
  {type:'video',src:'video04.mp4',poster:'poster04.jpg',caption:'E agora, o recado mais importante. ✨'}
];

/* ---------- Céu: estrelas, brilhos e estrelas cadentes ---------- */
(function sky(){
  const c = $('#sky'), x = c.getContext('2d'); let w, h, stars = [], shoots = [];
  function size(){ const d = Math.min(devicePixelRatio||1, 2); w = c.width = innerWidth*d; h = c.height = innerHeight*d; c.style.width = innerWidth+'px'; c.style.height = innerHeight+'px';
    const n = Math.round(innerWidth*innerHeight/5500);
    stars = Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:(Math.random()*1.4+.3)*d,p:Math.random()*6.28,s:Math.random()*.02+.005,hue:Math.random()<.35?'200,185,255':'255,255,255'})); }
  function frame(){
    x.clearRect(0,0,w,h);
    for(const s of stars){ s.p+=s.s; const a=.35+.65*Math.abs(Math.sin(s.p)); x.fillStyle=`rgba(${s.hue},${a})`; x.beginPath(); x.arc(s.x,s.y,s.r,0,6.28); x.fill(); }
    if(Math.random()<.006 && shoots.length<2) shoots.push({x:Math.random()*w*.8+w*.2,y:Math.random()*h*.4,vx:-(6+Math.random()*5),vy:3+Math.random()*3,l:1});
    shoots = shoots.filter(t=>t.l>0);
    for(const t of shoots){ t.x+=t.vx; t.y+=t.vy; t.l-=.012; const g=x.createLinearGradient(t.x,t.y,t.x-t.vx*9,t.y-t.vy*9); g.addColorStop(0,`rgba(255,255,255,${t.l})`); g.addColorStop(1,'rgba(150,120,255,0)'); x.strokeStyle=g; x.lineWidth=2; x.beginPath(); x.moveTo(t.x,t.y); x.lineTo(t.x-t.vx*9,t.y-t.vy*9); x.stroke(); }
    requestAnimationFrame(frame);
  }
  addEventListener('resize',size); size(); frame();
})();

/* ---------- Música ambiente (sintetizada, sem arquivos externos) ---------- */
function initAudio(){
  if(audioCtx) return;
  const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
  audioCtx = new AC(); master = audioCtx.createGain(); master.gain.value = MUSIC; master.connect(audioCtx.destination);
  [110,164.81,220,277.18].forEach(freq=>{ const o=audioCtx.createOscillator(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter(),l=audioCtx.createOscillator(),lg=audioCtx.createGain();
    o.type='sine'; o.frequency.value=freq; f.type='lowpass'; f.frequency.value=700; g.gain.value=.022;
    l.frequency.value=.08+Math.random()*.1; lg.gain.value=.012; l.connect(lg); lg.connect(g.gain); l.start();
    o.connect(f); f.connect(g); g.connect(master); o.start(); });
  const notes=[523.25,659.25,783.99,987.77,783.99,659.25];
  let i=0; setInterval(()=>{ if(musicOn&&audioCtx.state==='running') bell(notes[i++%notes.length]); },2600);
}
function bell(f){ const now=audioCtx.currentTime,o=audioCtx.createOscillator(),g=audioCtx.createGain(); o.type='sine'; o.frequency.value=f; o.connect(g); g.connect(master);
  g.gain.setValueAtTime(0,now); g.gain.linearRampToValueAtTime(.05,now+.04); g.gain.exponentialRampToValueAtTime(.001,now+1.8); o.start(now); o.stop(now+1.9); }
function setVolume(duck){ if(master) master.gain.setTargetAtTime(!musicOn?0:(duck?DUCK:MUSIC),audioCtx.currentTime,.25); }

/* ---------- Transições entre cenas ---------- */
function show(id){
  const from = scenes.find(s=>s.classList.contains('active'));
  const to = document.getElementById(id);
  if(from===to) return;
  const go = ()=>{ scenes.forEach(s=>s.classList.remove('active','leaving')); to.classList.add('active'); current=id; window.scrollTo({top:0}); onEnter(id); };
  if(from){ from.classList.add('leaving'); setTimeout(go,650); } else go();
}
function onEnter(id){
  if(id==='call') sequence($('#call'));
  if(id==='album'){ albumIndex=0; playing=true; renderMedia(); } else stopMedia();
  if(id==='party') burst();
  if(id==='letter') revealLetter();
}
function sequence(scene){
  const items=[...scene.querySelectorAll('.seq,.seq-last')]; items.forEach(e=>e.classList.remove('in'));
  items.forEach((e,i)=>setTimeout(()=>{ if(current==='call') e.classList.add('in'); },1500+i*2600));
}
function revealLetter(){
  const els=[...document.querySelectorAll('.letter-card > *'), $('#replay')]; els.forEach(e=>e.classList.remove('in'));
  els.forEach((e,i)=>setTimeout(()=>{ if(current==='letter'){ e.classList.add('in'); if(i>1) e.scrollIntoView({behavior:'smooth',block:'center'}); } }, 600+i*(i<3?900:5200)));
}
function burst(){
  const box=$('.confetti'); box.innerHTML='';
  const cols=['#f4d8a4','#bba5ff','#8dd8ff','#ffffff'];
  for(let i=0;i<70;i++){ const s=document.createElement('i'); s.style.cssText=`left:${Math.random()*100}%;background:${cols[i%4]};animation-delay:${Math.random()*4}s;animation-duration:${4+Math.random()*4}s;width:${4+Math.random()*5}px;height:${6+Math.random()*8}px`; box.append(s); }
}

/* ---------- Álbum automático ---------- */
function stopMedia(){ clearTimeout(timer); token++; const v=document.querySelector('#mediaFrame video'); if(v){ v.pause(); } setVolume(false); }
function renderMedia(){
  stopMedia(); const my=token, item=media[albumIndex], frame=$('#mediaFrame'); frame.classList.remove('in'); frame.innerHTML='';
  const cap=$('#mediaCaption'); cap.classList.remove('in');
  let el;
  if(item.type==='image'){ el=document.createElement('img'); el.src=item.src; el.alt='Fotografia de uma lembrança'; el.className='kb'; frame.append(el); }
  else { el=document.createElement('video'); el.src=item.src; el.poster=item.poster; el.controls=true; el.playsInline=true; el.setAttribute('playsinline',''); el.preload='auto'; el.setAttribute('aria-label','Vídeo de lembrança'); frame.append(el); }
  requestAnimationFrame(()=>{ frame.classList.add('in'); cap.textContent=item.caption; cap.classList.add('in'); });
  $('#counter').textContent=String(albumIndex+1).padStart(2,'0')+' / '+String(media.length).padStart(2,'0');
  $('#progress').style.width=((albumIndex+1)/media.length*100)+'%';
  $('#pauseBtn').textContent=playing?'❚❚':'▶';
  if(item.type==='image'){ if(playing) timer=setTimeout(()=>{ if(my===token) advance(); },PHOTO_MS); }
  else {
    setVolume(true);
    el.addEventListener('ended',()=>{ if(my===token && playing) advance(); });
    el.addEventListener('pause',()=>{ if(my===token && !el.ended) setVolume(false); });
    el.addEventListener('play',()=>{ if(my===token) setVolume(true); });
    if(playing){ const p=el.play(); if(p&&p.catch) p.catch(()=>{ el.muted=true; el.play().catch(()=>{}); }); }
  }
}
function advance(){ if(albumIndex>=media.length-1){ show('party'); } else { albumIndex++; renderMedia(); } }
function step(n){ albumIndex=(albumIndex+n+media.length)%media.length; renderMedia(); }

/* ---------- Eventos ---------- */
$('#start').addEventListener('click',()=>{ initAudio(); if(audioCtx&&audioCtx.state==='suspended') audioCtx.resume(); show('call'); });
document.querySelectorAll('.next').forEach(b=>b.addEventListener('click',()=>show('album')));
$('#prev').addEventListener('click',()=>step(-1));
$('#next').addEventListener('click',()=>step(1));
$('#pauseBtn').addEventListener('click',()=>{ playing=!playing; const v=document.querySelector('#mediaFrame video');
  if(v){ playing?v.play().catch(()=>{}):v.pause(); $('#pauseBtn').textContent=playing?'❚❚':'▶'; }
  else { playing?(renderMedia()):(clearTimeout(timer),$('#pauseBtn').textContent='▶'); } });
$('#toParty').addEventListener('click',()=>show('party'));
$('#toLetter').addEventListener('click',()=>show('letter'));
$('#replay').addEventListener('click',()=>show('intro'));
$('#soundToggle').addEventListener('click',()=>{ musicOn=!musicOn;
  if(master) master.gain.value=musicOn?(document.querySelector('#mediaFrame video')&&current==='album'?DUCK:MUSIC):0; $('#soundToggle').innerHTML=musicOn?'♫ <span>Som ligado</span>':'♫ <span>Som desligado</span>'; });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&audioCtx) audioCtx.suspend(); else if(audioCtx) audioCtx.resume(); });
