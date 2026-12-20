#!/usr/bin/env python3
"""بناء ١١: تلوين ليلي حقيقي للشخصيات القديمة (كان للرسومات القديمة بس ومش واضح)،
وزرار «كلّم» نزل شريط سفلي يمين بعيد عن جسم الشخصية."""
P='index.html'
s=open(P,encoding='utf-8').read()
def rep(old,new,tag):
    global s
    assert s.count(old)==1,'%s: %d'%(tag,s.count(old))
    s=s.replace(old,new,1); print('ok',tag)

# 1) الزرار: شريط سفلي يمين، مش على وسط الشخصية
rep("""#talk{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);""",
    """#talk{position:absolute;left:auto;right:14px;bottom:calc(18px + env(safe-area-inset-bottom));transform:none;""",
    'talk-pos')
rep("#talk:active{transform:translateX(-50%) scale(.96)}","#talk:active{transform:scale(.96)}",'talk-active')

# 2) تلوين ليلي لكل شخصية قديمة (مش البطل): البطل مرسوم أصلاً بليل، والباقي كان منوّر
rep("""  const mat=new THREE.MeshBasicMaterial({map:set.tex[0][0],transparent:false,alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,color:(isArt?0xffffff:0xf2f4f8)});""",
    """  const _isHero=!!(set&&set.key==='hero');
  const mat=new THREE.MeshBasicMaterial({map:set.tex[0][0],transparent:false,alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,color:(_isHero?0xffffff:0xc6cddb)});""",
    'night-tint-real')
# الخط الخارجي ياخد نفس التلوين عشان ما يفضلش فاتح
rep("""  const rm=new THREE.MeshBasicMaterial({map:set.tex[0][0],color:0x07090f,""",
    """  const rm=new THREE.MeshBasicMaterial({map:set.tex[0][0],color:0x05070c,""",
    'rim-dark')
open(P,'w',encoding='utf-8').write(s)
print('ok')
