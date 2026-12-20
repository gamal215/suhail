/* ===== سُهيل — ui, input, loop ===== */
const stage=qs('#stage');
const joyEl=qs('#joy'),joyKnob=qs('#joyKnob');
const talkBtn=qs('#talk'),dlg=qs('#dlg'),dlgName=qs('#dlgName'),dlgText=qs('#dlgText');
const sndBtn=qs('#snd');
/* audio: off until the player taps the speaker; a missing clip never blocks anything */
const AUDIO={on:false,el:null,src:{},vol:0.55};
function playLine(txt){
  if(!AUDIO.on||!txt) return;
  const u=AUDIO.src[txt];
  if(!u) return;
  try{
    if(!AUDIO.el) AUDIO.el=new Audio();
    AUDIO.el.src=u;AUDIO.el.volume=AUDIO.vol;
    const p=AUDIO.el.play();
    if(p&&p.catch) p.catch(function(){});
  }catch(e){}
}

/* ---------- صوت المدينة: مُولَّد جوّه المتصفح — مفيش أي ملف ولا تحميل ---------- */
const SFX={ctx:null,master:null,buf:null,ready:false,on:false,stepAcc:0,nextCar:5+Math.random()*7};
function sfxInit(){
  if(SFX.ready) return true;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return false;
    const ctx=new AC();
    const master=ctx.createGain(); master.gain.value=0.0001; master.connect(ctx.destination);
    const len=Math.floor(ctx.sampleRate*2), buf=ctx.createBuffer(1,len,ctx.sampleRate), d=buf.getChannelData(0);
    let last=0;
    for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+0.02*w)/1.02; d[i]=last*3.2; }
    const hum=ctx.createBufferSource(); hum.buffer=buf; hum.loop=true;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=300; lp.Q.value=0.6;
    const hg=ctx.createGain(); hg.gain.value=0.16;
    hum.connect(lp); lp.connect(hg); hg.connect(master); hum.start();
    const air=ctx.createBufferSource(); air.buffer=buf; air.loop=true;
    const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=900; bp.Q.value=0.7;
    const ag=ctx.createGain(); ag.gain.value=0.012;
    air.connect(bp); bp.connect(ag); ag.connect(master); air.start();
    SFX.ctx=ctx; SFX.master=master; SFX.buf=buf; SFX.ready=true;
    return true;
  }catch(e){ return false; }
}
function sfxSetOn(on){
  if(on){
    if(!sfxInit()) return;
    try{ if(SFX.ctx.state==='suspended') SFX.ctx.resume(); }catch(e){}
    try{ SFX.master.gain.setTargetAtTime(0.9,SFX.ctx.currentTime,0.6); }catch(e){}
  }else if(SFX.ready){
    try{ SFX.master.gain.setTargetAtTime(0.0001,SFX.ctx.currentTime,0.25); }catch(e){}
  }
  SFX.on=on;
}
function sfxNoise(dur,freq,q,gain,rate){
  if(!SFX.on||!SFX.ready) return;
  try{
    const ctx=SFX.ctx,t=ctx.currentTime;
    const s=ctx.createBufferSource(); s.buffer=SFX.buf; s.playbackRate.value=rate||1;
    const f=ctx.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q;
    const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(gain,t+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f); f.connect(g); g.connect(SFX.master);
    s.start(t); s.stop(t+dur+0.02);
  }catch(e){}
}
function sfxStep(){ sfxNoise(0.13,420,0.9,0.05,0.6+Math.random()*0.3); }
function sfxTap(){ sfxNoise(0.06,1500,1.6,0.035,1); }
function sfxDistantCar(){
  if(!SFX.on||!SFX.ready) return;
  try{
    const ctx=SFX.ctx,t=ctx.currentTime,d=2.6+Math.random()*2.2;
    const s=ctx.createBufferSource(); s.buffer=SFX.buf; s.playbackRate.value=0.8+Math.random()*0.5;
    const f=ctx.createBiquadFilter(); f.type='lowpass';
    f.frequency.setValueAtTime(220,t);
    f.frequency.linearRampToValueAtTime(900,t+d*0.45);
    f.frequency.linearRampToValueAtTime(180,t+d);
    const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(0.06,t+d*0.4);
    g.gain.linearRampToValueAtTime(0.0001,t+d);
    s.connect(f); f.connect(g); g.connect(SFX.master);
    s.start(t); s.stop(t+d+0.05);
  }catch(e){}
}
function sfxTick(dt){
  if(!SFX.on||!SFX.ready) return;
  SFX.nextCar-=dt;
  if(SFX.nextCar<=0){ SFX.nextCar=9+Math.random()*14; sfxDistantCar(); }
}

if(sndBtn){
  sndBtn.addEventListener('pointerdown',function(e){
    e.stopPropagation();
    AUDIO.on=!AUDIO.on;
    sndBtn.classList.toggle('on',AUDIO.on);
    sfxSetOn(AUDIO.on);
    if(AUDIO.on&&dlgState) playLine(dlgState.d.lines[dlgState.i]);
  });
}
const intro=qs('#intro'),startBtn=qs('#start');
const diagEl=qs('#diag');

/* ---------- sizing ---------- */
let resScale=1;
function applySize(){
  const w=window.innerWidth,h=window.innerHeight;
  const dpr=Math.min(window.devicePixelRatio||1,2)*resScale;
  renderer.setPixelRatio(dpr);
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',()=>{applySize();});

/* ---------- input ---------- */
const pointerState={joy:null,cam:null};
let joyOrigin={x:0,y:0};

function setJoyFromEvent(e){
  const dx=e.clientX-joyOrigin.x,dy=e.clientY-joyOrigin.y;
  const max=64;
  const len=Math.hypot(dx,dy)||1;
  const k=Math.min(1,max/len);
  const jx=dx*k,jy=dy*k;
  joyKnob.style.transform='translate('+jx+'px,'+jy+'px)';
  INPUT.x=clamp(dx/max,-1,1);
  INPUT.y=clamp(-dy/max,-1,1);
}

stage.addEventListener('pointerdown',(e)=>{
  if(intro.style.display!=='none') return;
  try{stage.setPointerCapture(e.pointerId);}catch(err){}
  if(e.clientX<window.innerWidth*0.44&&pointerState.joy===null){
    pointerState.joy=e.pointerId;
    joyOrigin={x:e.clientX,y:e.clientY};
    joyEl.style.display='block';
    joyEl.style.left=e.clientX+'px';
    joyEl.style.top=e.clientY+'px';
    joyKnob.style.transform='translate(0px,0px)';
  }else if(pointerState.cam===null){
    pointerState.cam={id:e.pointerId,x:e.clientX,y:e.clientY};
  }
},{passive:true});

stage.addEventListener('pointermove',(e)=>{
  if(pointerState.joy===e.pointerId) setJoyFromEvent(e);
  else if(pointerState.cam&&pointerState.cam.id===e.pointerId){
    CAM.yaw-=(e.clientX-pointerState.cam.x)*0.006;
    CAM.pitch=clamp(CAM.pitch+(e.clientY-pointerState.cam.y)*0.004,-0.15,0.75);
    pointerState.cam.x=e.clientX;pointerState.cam.y=e.clientY;
  }
},{passive:true});

function clearInput(){
  pointerState.joy=null;pointerState.cam=null;
  INPUT.x=0;INPUT.y=0;
  for(var k in keys) keys[k]=false;
  joyEl.style.display='none';
  joyKnob.style.transform='translate(0px,0px)';
}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',function(){ if(document.hidden) clearInput(); });
window.addEventListener('pagehide',clearInput);

function endPointer(e){
  try{stage.releasePointerCapture(e.pointerId);}catch(err){}
  if(pointerState.joy===e.pointerId){
    pointerState.joy=null;INPUT.x=0;INPUT.y=0;
    joyEl.style.display='none';
    joyKnob.style.transform='translate(0px,0px)';
  }
  if(pointerState.cam&&pointerState.cam.id===e.pointerId) pointerState.cam=null;
}
stage.addEventListener('pointerup',endPointer,{passive:true});
stage.addEventListener('pointercancel',endPointer,{passive:true});

const keys={};
window.addEventListener('keydown',(e)=>{keys[e.key.toLowerCase()]=true;});
window.addEventListener('keyup',(e)=>{keys[e.key.toLowerCase()]=false;});
function keyboardInput(){
  let x=0,y=0;
  if(keys['w']||keys['arrowup'])y+=1;
  if(keys['s']||keys['arrowdown'])y-=1;
  if(keys['a']||keys['arrowleft'])x-=1;
  if(keys['d']||keys['arrowright'])x+=1;
  if(x||y){INPUT.x=x;INPUT.y=y;}
  else if(pointerState.joy===null&&!AUTO){INPUT.x=0;INPUT.y=0;}
}

/* ---------- dialogue ---------- */
const DIALOGUE=[
  {who:'نور',lines:[
    'إنت واقف هنا من بدري. تاه؟',
    'الليل في سُهيل مش هادي زي ما بيبان.',
    'كل الناس هنا جايين من مكان تاني. محدش بيتولد في المدينة دي.',
    'شوف اللافتات المطفية في آخر الشارع؟ متحاولش تشغّلها.',
    'اللي جرّب قبل كده مشي… ومش رجع.',
    'ولو سمعت حد بيناديك باسمك وإنت مش شايف حد، متردّش.'
  ]},
  {who:'عم صابر',lines:[
    'الشوربة لسه سخنة. اقعد، الدنيا مش مستعجلة الليلة.',
    'الناس بتحكي عن مدينة تحت المدينة. أنا مش بصدّق… بس مش بضحّك كمان.'
  ]},
  {who:'ياسمين',lines:[
    'الشارع ده بيطول بالليل. مش عارفة ليه.',
    'امبارح كنت واقفة هنا، ولقيت نفسي عند الكوبري من غير ما أمشي.'
  ]},
  {who:'مصطفى',lines:[
    'مفيش نت هنا. ولا خطوط. بس البرج شغال.',
    'متسألنيش إزاي. أنا بس بصلّحه.'
  ]},
  {who:'أم خالد',lines:[
    'خد كوباية شاي؟ السكر زيادة عشان البرد.',
    'لو شفت ولدي في الشارع قوله يرجع. اسمه خالد، لابس جاكيت أزرق.'
  ]},
  {who:'حسن',lines:[
    'اللافتة اللي مطفية دي كانت بتنوّر الشارع كله.',
    'أنا فاكر لونها. مش فاكر امتى طفت.'
  ]},
  {who:'سلمى',lines:[
    'السوق بيفتح بعد المغرب وبيفضل مفتوح لحد ما الدنيا تهدى.',
    'الطماطم دي جاية من برّه المدينة. متسألنيش منين بالظبط.',
    'لو عايز حاجة كويسة، تعالى بدري قبل ما النور يطفي.'
  ]},
  {who:'عم رجب',lines:[
    'شاي بالنعناع؟ ده اللي بيمشي الشارع ده كله.',
    'أنا قاعد على الرصيف ده من قبل ما الشارع يتعبّد.',
    'كل اللي بيعدّي هنا بيشرب كوباية. حتى اللي مش بيدفع.'
  ]},
  {who:'زياد',lines:[
    'الشارع ده فيه أكل أحسن من اللي في وسط البلد، وده مش رأيي لوحدي.',
    'في مطعم في الآخر بيقفل الساعة اتنين. الأكل عنده بيخلص قبل كده.',
    'لو سمعت حد بينده «زياد» ومفيش حد ورايا… متبصش.',
    'أنا قاعد هنا كل ليلة. المطعم بيقفل، وأنا بفضل قاعد.',
    'اللي بيشتغل في المطعم ده مبيتكلمش. بيحط الأكل ويمشي.'
  ]},
  {who:'الحاجة زينب',lines:[
    'الخضار ده كله جاي من برّه المدينة. كل حاجة هنا جاية من برّه.',
    'أنا ساكنة في الحيّ ده من زمان… بس الشارع مش فاكرني.',
    'خد طماطم. مش هتعرف تاكلها هنا، بس خدها.',
    'أنا بحط الطماطم كل يوم في نفس المكان. الصبح بلاقيها مرتّبة تاني.'
  ]},
  {who:'يوسف',lines:[
    'الكورة دي مش بتعلى أكتر من كده. لو رميتها بترجع لوحدها.',
    'أنا بلعب هنا كل يوم. نفس اليوم، كل يوم.',
    'إنت شفت الشارع اللي بيطوّل؟ أنا شفته. مرة واحدة بس.',
    'لو رميت الكورة على الحيطة، بترجع لوحدها. أنا وقفت أرميها من زمان.'
  ]},
  {who:'عم فتحي',lines:[
    'أنا بصلّح راديوات قديمة. الشارع ده مفيش فيه نت ولا خطوط، بس الراديو بيشتغل.',
    'بيجيب صوت واحد بس، ودايمًا نفس الصوت. سيبته شغال عشان ميبقاش ساكت.',
    'الحارة هنا هادية أوي بالليل. الهدوء ده مش ريحانة… ده حاجة مستنية.',
    'الراديو ده كان بيجيب أخبار. دلوقتي بيجيب أغاني من سنة مش فاكرها.'
  ]},
  {who:'دينا',lines:[
    'أنا بشتغل في المحل ده بالليل. الشيفت بخلص الفجر، ومحدش بيعدّي بعد نص الليل.',
    'الشارع ده بيقفل لوحده. مش البواب بيقفله، هو بيقفل لوحده وأنا واقفة.',
    'كل يوم بقول هسيب الشغل وأمشي… وبفضل واقفة هنا.',
    'في حد بيقف على الناصية كل ليلة الساعة اتنين. بيبص على المحل وبيمشي.'
  ]},
  {who:'أم شوقي',lines:[
    'أنا ساكنة في الحارة دي من قبل ما الشارع الكبير يبقى فيه نور.',
    'الغسيل ده مش بيشفّ. بيفضل مبلول كده طول الليل، وأنا بنشره تاني الصبح.',
    'لو شوفت شوقي ابني قوله إن الأكل مستنيه. مش بيرد على التليفون من أسبوع.',
    'الغسيل ده بتاع ناس مش ساكنة هنا. أنا بنشره وأنا عارفة كده.'

  ]},
  {who:'مروة',lines:[
    'أنا خارجة من الشيفت دلوقتي. المستشفى في آخر الشارع ده، ومحدش بيسألني فين بالظبط.',
    'بنستقبل حالات كل ليلة. نفس الحالة، بنفس الاسم، وكل مرة بتدخل من الباب الأولاني.',
    'أنا بعدّ السلّم كل يوم. امبارح كان خمسة وتلاتين درجة. النهاردة ستة وتلاتين.'
  ]},
  {who:'حمادة',lines:[
    'شاي بالنعناع لصاحب المحل ده؟ المحل مقفول من ساعة، بس الطلب ثابت.',
    'أنا بلف على كل الدكاكين. آخر دكانة في السوق بدفع فيها من جيبي، ومش عارف ليه.',
    'الصينية بترجع فاضية كل مرة. حتى الكوبايات اللي مش حد بياخدها.'
  ]},
  {who:'عم سيد',lines:[
    'البرتقان ده بيفضل طازة من أسبوع. مش عارف ليه، ومش بسأل.',
    'أنا بجيبه من نفس العربية كل ليلة. والعربية بتوصل وتمشي وأنا مش شايفها بتوصل.',
    'خد واحدة. لو طلعت حلوة، يبقى الشارع ده لسه فيه حاجة صح.'
  ]}
];

let dlgState=null,dlgWho=null;
function openDialogue(d,who){
  dlgState={d:d,i:0,typing:true,shown:0};
  dlgWho=who||NOOR||null;
  if(dlgWho){
    const nx=dlgWho.group.position.x,nz=dlgWho.group.position.z;
    CAM.focusYaw=Math.atan2(PLAYER.pos.x-nx,PLAYER.pos.z-nz)+0.5;
    CAM.dist=4.8;CAM.pitch=0.12;
  }
  dlg.style.display='block';
  dlgName.textContent=d.who;
  typeLine();
}
function typeLine(){
  sfxTap();
  const line=dlgState.d.lines[dlgState.i];
  dlgState.shown=0;dlgState.typing=true;
  var h0=qs('#dlgHint');if(h0)h0.textContent='المس الشاشة تكمل';
  playLine(line);
  var mo0=qs('#dlgMore');if(mo0)mo0.classList.remove('on');
  dlgText.textContent='';
  clearInterval(dlgState.timer);
  dlgState.timer=setInterval(()=>{
    dlgState.shown+=0.95;
    dlgText.textContent=line.slice(0,Math.floor(dlgState.shown));
    if(dlgState.shown>=line.length){
      dlgState.typing=false;
      clearInterval(dlgState.timer);
      var h=qs('#dlgHint');if(h)h.textContent='المس للجملة الجاية';
      var mo=qs('#dlgMore');if(mo)mo.classList.add('on');
    }
  },18);
}
dlg.addEventListener('pointerdown',(e)=>{
  e.stopPropagation();
  if(!dlgState) return;
  if(dlgState.typing){
    clearInterval(dlgState.timer);
    dlgText.textContent=dlgState.d.lines[dlgState.i];
    dlgState.typing=false;
    return;
  }
  dlgState.i++;
  if(dlgState.i>=dlgState.d.lines.length){closeDialogue();}
  else typeLine();
});
function closeDialogue(){dlg.style.display='none';if(dlgState)clearInterval(dlgState.timer);dlgState=null;
  CAM.focusYaw=null;CAM.dist=7.0;CAM.pitch=0.20;dlgWho=null;}

/* ---------- proximity ---------- */
let nearWho=null;
function checkProximity(){
  let best=null,bd=1e9;
  if(NOOR){
    const d=Math.hypot(PLAYER.pos.x-NOOR.group.position.x,PLAYER.pos.z-NOOR.group.position.z);
    if(d<3.4){best=NOOR;bd=d;}
  }
  for(const n of NPCS){
    if(!n.dlg) continue;
    const d=Math.hypot(PLAYER.pos.x-n.group.position.x,PLAYER.pos.z-n.group.position.z);
    if(d<2.9&&d<bd){best=n;bd=d;}
  }
  nearWho=best;
  if(best&&!dlgState) talkBtn.textContent='كلّم '+(best.dlg?best.dlg.who:'نور');
  if(!dlgState) talkBtn.style.display=best?'block':'none';
}
talkBtn.addEventListener('pointerdown',(e)=>{
  e.stopPropagation();
  if(dlgState) return;
  if(!nearWho) return;
  openDialogue(nearWho.dlg||DIALOGUE[0],nearWho);
  talkBtn.style.display='none';
});

/* ---------- rain ---------- */
let rain=null;
function makeRain(){
  const N=520;
  const pos=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    pos[i*3]=rnd(-16,16);
    pos[i*3+1]=rnd(0,22);
    pos[i*3+2]=rnd(-16,16);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0x9fc4dc,size:0.024,transparent:true,opacity:0.30,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  rain=new THREE.Points(g,m);
  rain.frustumCulled=false;
  scene.add(rain);
}
makeRain();
if(new URLSearchParams(location.search).get('norain')) rain.visible=false;
function updateRain(dt){
  if(!rain) return;
  const p=rain.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    let y=p.getY(i)-dt*11;
    if(y<0){
      y=18+Math.random()*6;
      p.setX(i,PLAYER.pos.x+rnd(-16,16));
      p.setZ(i,PLAYER.pos.z+rnd(-16,16));
    }
    p.setY(i,y);
  }
  p.needsUpdate=true;
}

/* ---------- loop ---------- */
let last=performance.now(),acc=0,frames=0,fps=60,adaptT=0;
function tick(now){
  requestAnimationFrame(tick);
  let dt=(now-last)/1000;last=now;
  if(dt>0.1)dt=0.1;
  keyboardInput();
  updatePlayer(dt);
  sfxTick(dt);
  updateNPCs(dt);
  if(CAM.focusYaw!==null&&CAM.focusYaw!==undefined){
    let dy=((CAM.focusYaw-CAM.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
    CAM.yaw+=dy*Math.min(1,dt*7);
    if(Math.abs(dy)<0.004){CAM.yaw=CAM.focusYaw;CAM.focusYaw=null;}
  }
  updateCamera(dt,false);
  updateKerb();
  updateRain(dt);
  checkProximity();
  animateNoor(dt);
  renderer.render(scene,camera);

  /* adaptive resolution */
  frames++;acc+=dt;adaptT+=dt;
  if(acc>0.5){fps=frames/acc;frames=0;acc=0;}
  if(adaptT>1.6){
    adaptT=0;
    if(fps<44&&resScale>0.6){resScale=Math.max(0.6,resScale-0.12);applySize();}
    else if(fps>57&&resScale<1){resScale=Math.min(1,resScale+0.06);applySize();}
  }
  if(diagEl&&diagEl.style.display==='block'){
    const info=renderer.info.render;
    diagEl.textContent='signs '+SIGN_GROUP.children.length+' · p '+PLAYER.pos.x.toFixed(1)+','+PLAYER.pos.z.toFixed(1)+' · fps '+fps.toFixed(0)+' · calls '+info.calls+' · tris '+(info.triangles/1000).toFixed(1)+'k · res '+resScale.toFixed(2)+' · dpr '+renderer.getPixelRatio().toFixed(2);
  }
}

function animateNoor(dt){
  if(!NOOR) return;
  const d=Math.hypot(PLAYER.pos.x-NOOR.group.position.x,PLAYER.pos.z-NOOR.group.position.z);
  if(d<7){
    const target=Math.atan2(PLAYER.pos.x-NOOR.group.position.x,PLAYER.pos.z-NOOR.group.position.z);
    let dd=target-NOOR.group.rotation.y;
    while(dd>Math.PI)dd-=Math.PI*2;
    while(dd<-Math.PI)dd+=Math.PI*2;
    NOOR.group.rotation.y+=dd*Math.min(1,dt*2.4);
  }
  NOOR.facing=NOOR.group.rotation.y;
  animateChar(NOOR,dt,false,0,CAM.yaw);
}

window.onerror=function(m,src,l,c,e){var d=document.createElement('div');d.id='oerr';d.textContent='ERR '+m+' @'+l+':'+c;document.body.appendChild(d);};
window.addEventListener('unhandledrejection',function(e){
  var d=document.createElement('div');d.id='err';d.textContent='REJ '+((e.reason&&e.reason.message)||e.reason);document.body.appendChild(d);
});
/* ---------- boot ---------- */
const params=new URLSearchParams(location.search);
let AUTO=false;
const barEl=qs('#bar i'),barTxt=qs('#barTxt');
let bootStep=0,bootTotal=8;
function prog(txt){
  bootStep++;
  var pc=Math.min(100,Math.round(bootStep/bootTotal*100));
  if(barEl) barEl.style.width=pc+'%';
  if(barTxt&&txt) barTxt.textContent=txt;
}
const FOLK_KEYS_ALL=['npcA','npcB','npcC','npcD','npcE','npcF','npcG','npcH','npcI','npcJ','npcK','npcL','npcM','npcN','npcO','npcP','npcQ'];
let folkLoading=false;
function loadFolk(){
  if(folkLoading) return Promise.resolve();
  folkLoading=true;
  return Promise.all(FOLK_KEYS_ALL.map(function(k){
    return loadSpriteArt(k).then(function(st){FOLK_ART[k]=st;}).catch(function(){});
  })).then(function(){ spawnNPCs(); });
}
async function boot(){
  if(params.has('refltest'))REFLTEST=true;
  applySize();
  if(barTxt) barTxt.textContent='بيحمّل الخط…';
  try{
    await document.fonts.load('900 90px "Noto Kufi Arabic"');
    await document.fonts.load('700 16px "Noto Kufi Arabic"');
  }catch(e){}
  prog('بيجهّز البطل…');
  try{ HERO_ART=await loadSpriteArt('hero'); }catch(e){ HERO_ART=null; }
  prog('بيجهّز نور…');
  try{ NOOR_ART=await loadSpriteArt('noor'); }catch(e){ NOOR_ART=null; }
  prog('بيبني الشارع…');
  buildWorld();
  buildCamOccluders();
  spawnCast();
  prog('جاهز');
  if(barTxt) barTxt.textContent='جاهز';
  if(startBtn) startBtn.style.display='';
  if(params.get('player')==='0'&&PLAYER.ch) PLAYER.ch.group.visible=false;
  if(params.get('hide')){params.get('hide').split(',').forEach(function(n){var o=scene.getObjectByName(n);if(o)o.visible=false;});}
  if(params.has('diag')) diagEl.style.display='block';
  if(params.has('probe')&&SIGN_GROUP.children.length){
    const s0=SIGN_GROUP.children[0];
    const p0=new THREE.Vector3();s0.getWorldPosition(p0);
    PLAYER.pos.set(p0.x>0?5.5:-5.5,0,p0.z);
    CAM.yaw=p0.x>0?-Math.PI/2:Math.PI/2;CAM.dist=5.5;CAM.pitch=0.05;
    diagEl.style.display='block';
    diagEl.textContent='sign0 '+p0.x.toFixed(1)+','+p0.y.toFixed(1)+','+p0.z.toFixed(1);
    intro.style.display='none';
  }
  if(params.has('shot')){
    await loadFolk();
    intro.style.display='none';
    if(params.get('yaw'))CAM.yaw=parseFloat(params.get('yaw'));
    if(params.get('pitch'))CAM.pitch=parseFloat(params.get('pitch'));
    if(params.get('dist'))CAM.dist=parseFloat(params.get('dist'));
    if(params.get('z'))PLAYER.pos.z=parseFloat(params.get('z'));
    if(params.get('x'))PLAYER.pos.x=parseFloat(params.get('x'));
  }
  if(params.has('auto')){AUTO=true;INPUT.y=1;}
  if(params.has('talk')){openDialogue(DIALOGUE[0]);}
  if(params.has('dlg')){
    const di=parseInt(params.get('dlg'),10)||0;
    const d0=DIALOGUE[di]||DIALOGUE[0];
    let who0=null;
    try{ who0=(STANDERS||[]).find(function(o){return o&&o.dlg===di;})||null; }catch(e){}
    openDialogue(d0,who0);
  }
  if(params.has('snd')){AUDIO.on=true;if(sndBtn)sndBtn.classList.add('on');sfxSetOn(true);}
  if(params.has('dbg')){
    window.CAMDBG={want:-1,hit:''};
    var de=document.createElement('div');de.id='dbg2';de.style.cssText='position:fixed;top:0;left:0;z-index:99;background:#000;color:#0f0;font:11px monospace;padding:2px';document.body.appendChild(de);
    var no=NOOR?('noor '+NOOR.group.position.x.toFixed(1)+','+NOOR.group.position.z.toFixed(1)+' art='+NOOR.art+' map='+(NOOR.mat.map&&NOOR.mat.map.image?NOOR.mat.map.image.width+'x'+NOOR.mat.map.image.height:'none')+' vis='+NOOR.plane.visible+' h='+NOOR.h):'no noor';
    var np=NPCS.map(function(n){return (n.group.position.x).toFixed(1)+','+(n.group.position.z).toFixed(1)+' art='+n.art+' vis='+n.plane.visible+' sc='+n.plane.scale.x.toFixed(2)+'/'+n.plane.scale.y.toFixed(2)+' gw='+n.plane.geometry.parameters.width.toFixed(2)+' gh='+n.plane.geometry.parameters.height.toFixed(2)+' y='+n.plane.position.y.toFixed(2);}).join(' / ');
    setTimeout(function(){var d3=document.getElementById('dbg2');if(d3)d3.textContent='CAM '+camera.position.x.toFixed(1)+','+camera.position.y.toFixed(1)+','+camera.position.z.toFixed(1)+' look '+CAM.look.x.toFixed(1)+','+CAM.look.z.toFixed(1)+' want '+(CAMDBG.want).toFixed(2)+' d '+(CAM_V.d).toFixed(2)+' lift '+(CAM_V.lift).toFixed(2)+' hit '+CAMDBG.hit+' | '+d3.textContent;},2000);
    de.textContent='cam '+camera.position.x.toFixed(1)+','+camera.position.y.toFixed(1)+','+camera.position.z.toFixed(1)+' pl '+PLAYER.pos.x.toFixed(1)+','+PLAYER.pos.z.toFixed(1)+' yaw '+CAM.yaw.toFixed(2)+' | '+no+' | art='+(typeof ART!=='undefined'?'yes':'no')+' | set='+(NOOR_ART?'loaded':'null')+' || '+np;
  }
  CAM.cur.set(0,0,0);
  updateCamera(0,true);
  camera.position.copy(CAM.cur);camera.lookAt(CAM.look);
  if(params.get('hit')){
    var xy=params.get('hit').split(',');
    var rc=new THREE.Raycaster();
    rc.setFromCamera(new THREE.Vector2(parseFloat(xy[0]),parseFloat(xy[1])),camera);
    var hits=rc.intersectObjects(scene.children,true).filter(function(o){return o.object.isMesh&&o.distance>1;}).slice(0,3);
    document.title='cam'+camera.position.x.toFixed(1)+','+camera.position.y.toFixed(2)+','+camera.position.z.toFixed(1)+' pl'+PLAYER.pos.x.toFixed(1)+','+PLAYER.pos.y.toFixed(2)+','+PLAYER.pos.z.toFixed(1)+' || '+(hits.length?hits.map(function(h){return (h.object.name||'?')+'/'+h.object.geometry.type+'/d'+h.distance.toFixed(1)+'/p'+h.point.x.toFixed(1)+','+h.point.y.toFixed(2)+','+h.point.z.toFixed(1)+'/op'+(h.object.material.opacity!==undefined?h.object.material.opacity.toFixed(2):'-');}).join(' ~ '):'miss');
  }
  if(params.has('geo')){
    var out=[];
    scene.traverse(function(o){
      if(!o.isMesh||!o.geometry||!o.geometry.attributes||!o.geometry.attributes.position)return;
      var g=o.geometry;g.computeBoundingBox();
      var bb=g.boundingBox, nan=0, pos=g.attributes.position.array;
      for(var i=0;i<pos.length;i++) if(!isFinite(pos[i])) nan++;
      out.push((o.name||'?')+'/'+g.type+'/n'+g.attributes.position.count+'/nan'+nan+'/x'+bb.min.x.toFixed(0)+'..'+bb.max.x.toFixed(0)+'/y'+bb.min.y.toFixed(1)+'..'+bb.max.y.toFixed(1)+'/z'+bb.min.z.toFixed(0)+'..'+bb.max.z.toFixed(0));
    });
    document.title=out.join(' ## ');
  }
  if(params.has('tall')){
    try{
      var sm2=scene.getObjectByName('solid');
      var a2=sm2.geometry.attributes.position.array, best=null, bestY=-1e9, big=null, bigA=0;
      for(var i2=0;i2<a2.length;i2+=9){
        var my=Math.max(a2[i2+1],a2[i2+4],a2[i2+7]);
        if(my>bestY){bestY=my;best=i2;}
        var ex=Math.max(Math.abs(a2[i2]-a2[i2+3]),Math.abs(a2[i2]-a2[i2+6]));
        var ey=Math.abs(a2[i2+1]-a2[i2+4]);
        var ez=Math.max(Math.abs(a2[i2+2]-a2[i2+5]),Math.abs(a2[i2+2]-a2[i2+8]));
        var ar=Math.max(ex*ey,ex*ez,ey*ez);
        if(ar>bigA){bigA=ar;big=i2;}
      }
      function tri(b){return a2[b].toFixed(1)+','+a2[b+1].toFixed(1)+','+a2[b+2].toFixed(1)+' | '+a2[b+3].toFixed(1)+','+a2[b+4].toFixed(1)+','+a2[b+5].toFixed(1)+' | '+a2[b+6].toFixed(1)+','+a2[b+7].toFixed(1)+','+a2[b+8].toFixed(1);}
      document.title='TALL y'+bestY.toFixed(1)+' ['+tri(best)+'] ## BIG a'+bigA.toFixed(0)+' ['+tri(big)+']';
    }catch(e){document.title='ERR '+e.message;}
  }
  updateKerb();
  requestAnimationFrame(tick);
}
startBtn.addEventListener('click',()=>{
  intro.style.display='none';
  loadFolk();
  document.body.classList.add('playing');
});
boot();
</script>
</body>
</html>
