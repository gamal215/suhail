#!/usr/bin/env python3
"""سُهيل — patch 2: ambient city sound, generated in the browser (no audio files).
Run from the project root after patch1: python3 patch2.py"""
import os
p='index.html'; s=open(p,encoding='utf-8').read()
assert 'SFX=' not in s, 'patch2 already applied'

SFX = r'''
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
'''

# 1) insert the engine right after the AUDIO player block
anchor = """if(sndBtn){
  sndBtn.addEventListener('pointerdown',function(e){
    e.stopPropagation();
    AUDIO.on=!AUDIO.on;"""
assert anchor in s, 'sndBtn anchor'
s = s.replace(anchor, SFX + "\n" + anchor, 1)
s = s.replace("    AUDIO.on=!AUDIO.on;\n    sndBtn.classList.toggle('on',AUDIO.on);",
              "    AUDIO.on=!AUDIO.on;\n    sndBtn.classList.toggle('on',AUDIO.on);\n    sfxSetOn(AUDIO.on);", 1)

# 2) footsteps
old = """  if(moving){
    mv.normalize();"""
assert old in s, 'moving anchor'
s = s.replace(old, """  if(moving){
    SFX.stepAcc+=dt;
    if(SFX.stepAcc>0.42){SFX.stepAcc=0;sfxStep();}
    mv.normalize();""", 1)

# 3) dialogue tick
old2 = """function typeLine(){
  const line=dlgState.d.lines[dlgState.i];"""
assert old2 in s, 'typeLine anchor'
s = s.replace(old2, """function typeLine(){
  sfxTap();
  const line=dlgState.d.lines[dlgState.i];""", 1)

# 4) per-frame ambience scheduler
old3 = """  updatePlayer(dt);
  updateNPCs(dt);"""
assert old3 in s, 'tick anchor'
s = s.replace(old3, """  updatePlayer(dt);
  sfxTick(dt);
  updateNPCs(dt);""", 1)

# 5) test hook: ?snd=1 turns sound on without a tap (headless check only)
old4 = """  if(params.has('talk')){openDialogue(DIALOGUE[0]);}"""
assert old4 in s, 'params anchor'
s = s.replace(old4, """  if(params.has('talk')){openDialogue(DIALOGUE[0]);}
  if(params.has('snd')){AUDIO.on=true;if(sndBtn)sndBtn.classList.add('on');sfxSetOn(true);}""", 1)

open(p,'w',encoding='utf-8').write(s)
print('patch2 ok:', os.path.getsize(p), 'bytes')
