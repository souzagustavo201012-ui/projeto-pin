const $ = s => document.querySelector(s);
const scenes = [...document.querySelectorAll('.scene')];
let current = 'intro', audioCtx, master, musicOn = true, albumIndex = 0;
const media = [
  {type:'image',src:'imagens/foto02.jpg',caption:'Uma lembrança que merece ficar guardada.'},
  {type:'image',src:'imagens/foto01.jpg',caption:'Um registro espontâneo, do jeitinho que a vida acontece.'},
  {type:'image',src:'imagens/foto03.jpg',caption:'Mais um pedacinho dessa história.'},
  {type:'image',src:'imagens/foto04.webp',caption:'Um dia especial merece ser lembrado.'},
  {type:'video',src:'video/video01.mp4',caption:'Alguns momentos ficam com a gente.'},
  {type:'video',src:'video/video-central-pin.mp4',caption:'Um momento especial — essa lembrança fica bem no centro do álbum. ✨',central:true},
  {type:'video',src:'video/video02.mp4',caption:'Mais uma memória para guardar.'},
  {type:'video',src:'video/video03.mp4',caption:'A alegria também mora nos detalhes.'},
  {type:'video',src:'video/video04.mp4',caption:'Que venham muitos outros momentos bons.'},
  {type:'video',src:'video/video05.mp4',caption:'E que essa coleção de lembranças continue crescendo.'}
];
function show(id){scenes.forEach(s=>s.classList.toggle('active',s.id===id));current=id;window.scrollTo({top:0,behavior:'smooth'});}
function initAudio(){
  if(audioCtx)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioCtx=new AC();master=audioCtx.createGain();master.gain.value=.14;master.connect(audioCtx.destination);
  // Trilha ambiente original, sintetizada no navegador: pads suaves e arpejo lento.
  [110,164.81,220].forEach((freq,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();o.type='sine';o.frequency.value=freq;f.type='lowpass';f.frequency.value=700;g.gain.value=.025;o.connect(f);f.connect(g);g.connect(master);o.start();});
  sparkle();
}
function sparkle(){
 if(!audioCtx||!musicOn)return;
 const now=audioCtx.currentTime;
 [523.25,659.25,783.99].forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(master);g.gain.setValueAtTime(0,now+i*.16);g.gain.linearRampToValueAtTime(.035,now+i*.16+.04);g.gain.exponentialRampToValueAtTime(.001,now+i*.16+1.1);o.start(now+i*.16);o.stop(now+i*.16+1.2);});
}
function renderMedia(){
 const item=media[albumIndex], frame=$('#mediaFrame');frame.innerHTML='';
 if(item.type==='image'){const img=document.createElement('img');img.src=item.src;img.alt='Fotografia de uma lembrança';frame.append(img);}
 else {const v=document.createElement('video');v.src=item.src;v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label','Vídeo de lembrança');frame.append(v);}
 $('#mediaCaption').textContent=item.caption;$('#counter').textContent=String(albumIndex+1).padStart(2,'0')+' / '+media.length;$('#progress').style.width=((albumIndex+1)/media.length*100)+'%';
}
function step(n){albumIndex=(albumIndex+n+media.length)%media.length;renderMedia();}
$('#start').addEventListener('click',()=>{initAudio();if(audioCtx?.state==='suspended')audioCtx.resume();show('call');});
document.querySelectorAll('.next').forEach(b=>b.addEventListener('click',()=>{show('album');renderMedia();}));
$('#prev').addEventListener('click',()=>step(-1));$('#next').addEventListener('click',()=>step(1));
$('#toParty').addEventListener('click',()=>show('party'));$('#toLetter').addEventListener('click',()=>show('letter'));
$('#replay').addEventListener('click',()=>{albumIndex=0;show('intro');});
$('#soundToggle').addEventListener('click',()=>{musicOn=!musicOn;if(master)master.gain.value=musicOn?.14:0;$('#soundToggle').innerHTML=musicOn?'♫ <span>Som ligado</span>':'♫ <span>Som desligado</span>';if(musicOn)sparkle();});
