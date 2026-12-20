#!/usr/bin/env python3
"""بناء 7: كاميرا حوار 3.9 فوق كتف البطل (الاتنين في الكادر)، HUD مش مقصوص،
نص «المس للمتابعة» واضح، وهوكين للتصوير: mouth=1 (وش من قدام على 3.9) و side=K (فريم جانبي)."""
P = 'index.html'
s = open(P, encoding='utf-8').read()


def rep(old, new, tag):
    global s
    n = s.count(old)
    assert n == 1, '%s: expected 1 hit, got %d' % (tag, n)
    s = s.replace(old, new, 1)
    print('ok', tag)


# 1) HUD: سطر الإرشاد ينزل تحت اسم اللعبة ويلفّ بدل ما يتقص على حد الشاشة
rep(
    "#hint{position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);\n"
    "  font-size:11px;color:#a9bccb;background:rgba(8,14,20,.5);border:1px solid rgba(120,160,190,.18);\n"
    "  padding:6px 12px;border-radius:999px;white-space:nowrap;backdrop-filter:blur(4px)}",
    "#hint{position:absolute;top:calc(78px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);\n"
    "  font-size:11px;color:#a9bccb;background:rgba(8,14,20,.55);border:1px solid rgba(120,160,190,.18);\n"
    "  padding:6px 12px;border-radius:13px;white-space:normal;width:max-content;max-width:calc(100vw - 48px);\n"
    "  text-align:center;line-height:1.6;backdrop-filter:blur(4px)}",
    'hud-hint-css')

# 2) نص التلميح تحت مربع الحوار
rep("'المس للجملة الجاية'", "'المس للجملة التالية'", 'dlg-hint-next')
rep("'المس الشاشة تكمل'", "'المس للمتابعة'", 'dlg-hint-continue')
s = s.replace('>المس الشاشة تكمل<', '>المس للمتابعة<')

# 3) الكاميرا تقدر تاخد هدف غير البطل (هدف الحوار بين البطل والـNPC)
rep(
    "function updateCamera(dt,immediate){\n  const tx=PLAYER.pos.x,ty=1.55,tz=PLAYER.pos.z;",
    "function updateCamera(dt,immediate){\n"
    "  const _fc=CAM.focus;\n"
    "  const tx=_fc?_fc.x:PLAYER.pos.x,ty=_fc?_fc.y:1.55,tz=_fc?_fc.z:PLAYER.pos.z;",
    'camera-focus')

# 4) إخراج الحوار: البطل بضهره شوية للكاميرا ووشه للـNPC، والـNPC في الكادر
rep(
    "    CAM.focusYaw=Math.atan2(PLAYER.pos.x-nx,PLAYER.pos.z-nz)+0.5;\n"
    "    CAM.dist=4.8;CAM.pitch=0.12;",
    "    const ax=nx-PLAYER.pos.x,az=nz-PLAYER.pos.z;\n"
    "    const face=Math.atan2(ax,az);\n"
    "    PLAYER.ch.facing=face;\n"
    "    if(dlgWho.facing!==undefined&&dlgWho!==PLAYER.ch) dlgWho.facing=Math.atan2(-ax,-az);\n"
    "    CAM.focusYaw=face+Math.PI+0.42;\n"
    "    CAM.dist=3.9;CAM.pitch=0.12;\n"
    "    CAM.focus=new THREE.Vector3(PLAYER.pos.x+ax*0.42,1.42,PLAYER.pos.z+az*0.42);",
    'dialogue-staging')

rep(
    "CAM.focusYaw=null;CAM.dist=7.0;CAM.pitch=0.20;dlgWho=null;}",
    "CAM.focusYaw=null;CAM.dist=7.0;CAM.pitch=0.20;dlgWho=null;CAM.focus=null;MOUTH_TEST=false;FRAME_FORCE=-1;}",
    'dialogue-close')

# 5) هوكات التصوير + إجبار الفريم
rep(
    "function animateChar(ch,dt,moving,speed,camYaw){",
    "let MOUTH_TEST=false,FRAME_FORCE=-1;\n"
    "function animateChar(ch,dt,moving,speed,camYaw){",
    'test-flags')

rep(
    "  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];\n"
    "  if(!moving&&d===0&&ch.set.talk&&typeof dlgWho!=='undefined'&&dlgWho===ch){",
    "  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];\n"
    "  if(FRAME_FORCE>=0&&ch===PLAYER.ch&&ch.set&&ch.set.tex){ tex=ch.set.tex[d][1+FRAME_FORCE]||tex; }\n"
    "  if(!moving&&d===0&&ch.set.talk&&((typeof dlgWho!=='undefined'&&dlgWho===ch)||(MOUTH_TEST&&ch===PLAYER.ch))){",
    'mouth-and-frame-force')

# 5b) هوك dlg=N كان بيدوّر على الواقفين في قايمة الإعدادات مش في الشخصيات اللي اتولدت فعلاً،
# فكان بيقع (dlgWho.group undefined) أو يفتح الحوار مع نور اللي بعيدة ٣٥ متر.
rep(
    "    try{ who0=(STANDERS||[]).find(function(o){return o&&o.dlg===di;})||null; }catch(e){}",
    "    try{ who0=(NPCS||[]).find(function(o){return o&&o.dlg===d0&&o.stand;})||"
    "(NPCS||[]).find(function(o){return o&&o.dlg===d0;})||null; }catch(e){}\n"
    "    if(who0&&who0.group){\n"
    "      const wf=who0.facing||0;\n"
    "      PLAYER.pos.x=who0.group.position.x+Math.sin(wf)*1.75;\n"
    "      PLAYER.pos.z=who0.group.position.z+Math.cos(wf)*1.75;\n"
    "    }",
    'dlg-hook-fix')

rep(
    "  if(params.has('snd')){AUDIO.on=true;",
    "  if(params.has('mouth')){\n"
    "    MOUTH_TEST=true;CAM.focus=null;CAM.dist=3.9;CAM.pitch=0.05;CAM.yaw=Math.PI;\n"
    "    PLAYER.ch.facing=Math.PI;\n"
    "    const mh=document.getElementById('dlgHint');if(mh)mh.textContent='';\n"
    "    const md=document.getElementById('dlg');if(md)md.style.display='none';\n"
    "  }\n"
    "  if(params.has('side')){\n"
    "    const sv=params.get('side');\n"
    "    CAM.focus=null;CAM.dist=3.6;CAM.pitch=0.05;CAM.yaw=Math.PI/2;\n"
    "    PLAYER.ch.facing=0;\n"
    "    FRAME_FORCE=(sv==='idle'||sv===''||sv==='s')?-1:(parseInt(sv,10)||0);\n"
    "    const sd=document.getElementById('dlg');if(sd)sd.style.display='none';\n"
    "    const sh=document.getElementById('hint');if(sh)sh.style.display='none';\n"
    "  }\n"
    "  if(params.has('snd')){AUDIO.on=true;",
    'shot-hooks')

open(P, 'w', encoding='utf-8').write(s)
print('build 7 patch applied,', len(s), 'bytes')
