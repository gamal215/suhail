#!/usr/bin/env python3
"""بناء 5: البطل الجديد — 6 فريمات مشي حقيقية لكل اتجاه + 3 تعبيرات وش."""
import json, re, sys, os
P='index.html'
s=open(P,encoding='utf-8').read()
import base64,glob
U={}
for f in glob.glob('art/hero4/*.png'):
    k=os.path.basename(f)[:-4]
    U[k]='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
assert len(U)==21, len(U)

hero={
 "front":{"idle":U['face0'],"walk":U['front0'],"frames":[U['front%d'%i] for i in range(6)],
          "talk":U['face1'],"smile":U['face2']},
 "back":{"idle":U['back0'],"walk":U['back1'],"frames":[U['back%d'%i] for i in range(6)]},
 "side":{"idle":U['side0'],"walk":U['side1'],"frames":[U['side%d'%i] for i in range(6)]},
}
new=json.dumps(hero,ensure_ascii=False,separators=(',',':'))

# 1) replace the "hero":{...} member of ART
i=s.index('const ART=')
j=s.index('"hero":',i)
k=j+len('"hero":')
assert s[k]=='{'
depth=0
for e in range(k,len(s)):
    if s[e]=='{':depth+=1
    elif s[e]=='}':
        depth-=1
        if depth==0: end=e+1;break
s=s[:j]+'"hero":'+new+s[end:]
print('hero art replaced')

# 2) loadSpriteArt: frames + expressions
old_loop="""  for(let d=0;d<3;d++){
    const src=a[dirs[d]];
    const idle=await loadArtImage(src.idle);
    const same=src.walk===src.idle;
    const walk=same?idle:await loadArtImage(src.walk);
    set.tex[d][0]=artTex(idle,false);
    set.tex[d][1]=same?set.tex[d][0]:artTex(walk,false);
    set.tex[d][2]=artTex(walk,true);
  }"""
new_loop="""  for(let d=0;d<3;d++){
    const src=a[dirs[d]];
    const idle=await loadArtImage(src.idle);
    set.tex[d][0]=artTex(idle,false);
    if(src.frames&&src.frames.length){
      for(let i=0;i<src.frames.length;i++){
        const im=(src.frames[i]===src.idle)?idle:await loadArtImage(src.frames[i]);
        set.tex[d][1+i]=artTex(im,false);
      }
      set.frames=src.frames.length;
    }else{
      const same=src.walk===src.idle;
      const walk=same?idle:await loadArtImage(src.walk);
      set.tex[d][1]=same?set.tex[d][0]:artTex(walk,false);
      set.tex[d][2]=artTex(walk,true);
    }
  }
  if(a.front&&a.front.talk){ set.talk=artTex(await loadArtImage(a.front.talk),false); }
  if(a.front&&a.front.smile){ set.smile=artTex(await loadArtImage(a.front.smile),false); }"""
assert old_loop in s
s=s.replace(old_loop,new_loop,1)

# 3) animateChar: pick walk frame from the cycle + talking face in dialogue
old_pose="""  const step=Math.floor(ch.phase*2.4)%2;
  const pose=moving?step+1:0;"""
new_pose="""  const nfr=(ch.set&&ch.set.frames)||0;
  const step=Math.floor(ch.phase*2.4)%(nfr||2);
  const pose=moving?(nfr?step+1:step+1):0;"""
assert old_pose in s
s=s.replace(old_pose,new_pose,1)

old_tex="""  const tex=ch.set.tex[d][pose];
  if(ch.mat.map!==tex){ch.mat.map=tex;}"""
new_tex="""  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];
  if(!moving&&d===0&&ch.set.talk&&typeof dlgWho!=='undefined'&&dlgWho===ch) tex=ch.set.talk;
  if(ch.mat.map!==tex){ch.mat.map=tex;}"""
assert old_tex in s
s=s.replace(old_tex,new_tex,1)

open(P,'w',encoding='utf-8').write(s)
print('ok size',os.path.getsize(P))
