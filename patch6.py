#!/usr/bin/env python3
"""بناء 6: عينين باينة، فم بيتحرك على فريمين، تحميل كسول لفريمات الجانب، وهوك dlg=N للحوار."""
import json, glob, base64, os
P='index.html'
s=open(P,encoding='utf-8').read()
F={}
for f in sorted(glob.glob('art/hero5/*.png')):
    F[os.path.basename(f)[:-4]]='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
assert len(F)==4, F.keys()

# 1) front: idle/talk/talk2/smile  + side lazy
i=s.index('const ART=')
j=s.index('"hero":',i); k=j+len('"hero":')
assert s[k]=='{'
depth=0
for e in range(k,len(s)):
    if s[e]=='{':depth+=1
    elif s[e]=='}':
        depth-=1
        if depth==0: end=e+1;break
hero=json.loads(s[k:end])
hero['front']['idle']=F['face_0']
hero['front']['talk']=F['face_1']
hero['front']['talk2']=F['face_2']
hero['front']['smile']=F['face_3']
hero['side']['lazy']=True
s=s[:j]+'"hero":'+json.dumps(hero,ensure_ascii=False,separators=(',',':'))+s[end:]
print('faces + lazy flag')

# 2) loadSpriteArt: skip lazy dirs, remember key, load talk2
old="""  for(let d=0;d<3;d++){
    const src=a[dirs[d]];
    const idle=await loadArtImage(src.idle);
    set.tex[d][0]=artTex(idle,false);
    if(src.frames&&src.frames.length){"""
new="""  set.key=key;set.lazy=[false,false,false];
  for(let d=0;d<3;d++){
    const src=a[dirs[d]];
    if(src.lazy){set.lazy[d]=true;set.tex[d][0]=set.tex[0][0]||null;continue;}
    const idle=await loadArtImage(src.idle);
    set.tex[d][0]=artTex(idle,false);
    if(src.frames&&src.frames.length){"""
assert old in s
s=s.replace(old,new,1)

old2="""  if(a.front&&a.front.talk){ set.talk=artTex(await loadArtImage(a.front.talk),false); }"""
new2="""  if(a.front&&a.front.talk){ set.talk=artTex(await loadArtImage(a.front.talk),false); }
  if(a.front&&a.front.talk2){ set.talk2=artTex(await loadArtImage(a.front.talk2),false); }"""
assert old2 in s
s=s.replace(old2,new2,1)

# 3) lazy loader
old3="const SPRITE_H=2.06"
new3="""function ensureLazy(key,d){
  const a=(typeof ART!=='undefined')?ART[key]:null,set=ART_TEX[key];
  if(!a||!set||!set.lazy||!set.lazy[d]) return;
  set.lazy[d]=false;
  const src=a[['front','back','side'][d]];
  if(!src) return;
  (async()=>{
    const idle=await loadArtImage(src.idle);
    set.tex[d][0]=artTex(idle,false);
    if(src.frames&&src.frames.length){
      for(let i=0;i<src.frames.length;i++){
        const im=(src.frames[i]===src.idle)?idle:await loadArtImage(src.frames[i]);
        set.tex[d][1+i]=artTex(im,false);
      }
    }
  })().catch(function(){});
}

const SPRITE_H=2.06"""
assert old3 in s
s=s.replace(old3,new3,1)

# 4) animateChar: fire lazy load + mouth flap
old4="""  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];
  if(!moving&&d===0&&ch.set.talk&&typeof dlgWho!=='undefined'&&dlgWho===ch) tex=ch.set.talk;"""
new4="""  if(ch.set.lazy&&ch.set.lazy[d]&&ch.set.key) ensureLazy(ch.set.key,d);
  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];
  if(!moving&&d===0&&ch.set.talk&&typeof dlgWho!=='undefined'&&dlgWho===ch){
    tex=(ch.set.talk2&&(Math.floor(ch.phase*7)%2))?ch.set.talk2:ch.set.talk;
  }"""
assert old4 in s
s=s.replace(old4,new4,1)

# 5) dlg=N hook next to the talk hook
old5="  if(params.has('talk')){openDialogue(DIALOGUE[0]);}"
new5="""  if(params.has('talk')){openDialogue(DIALOGUE[0]);}
  if(params.has('dlg')){
    const di=parseInt(params.get('dlg'),10)||0;
    const d0=DIALOGUE[di]||DIALOGUE[0];
    let who0=null;
    try{ who0=(STANDERS||[]).find(function(o){return o&&o.dlg===di;})||null; }catch(e){}
    openDialogue(d0,who0);
  }"""
assert old5 in s
s=s.replace(old5,new5,1)

open(P,'w',encoding='utf-8').write(s)
print('patch6 ok',os.path.getsize(P))
