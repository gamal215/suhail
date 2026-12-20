#!/usr/bin/env python3
"""بناء 8: مصنع واحد لكل الشخصيات — خط خارجي أسود بنفس سُمك البطل لكل شخصية
(كان للبطل والرسومات الجديدة بس)، وتلوين ليلي خفيف للرسومات القديمة عشان
متبانش «قصاصة ملزوقة». صفر بايت زيادة: الخط بيتحسب في المحرك مش محفور في الصور."""
P = 'index.html'
s = open(P, encoding='utf-8').read()


def rep(old, new, tag):
    global s
    assert s.count(old) == 1, '%s: %d hits' % (tag, s.count(old))
    s = s.replace(old, new, 1)
    print('ok', tag)


# 1) الخط الخارجي لكل شخصية، مش للرسومات الجديدة بس، وبسُمك واحد
rep(
    "  let rim=null;\n"
    "  if(isArt){\n"
    "    const rm=new THREE.MeshBasicMaterial({map:set.tex[0][0],color:0x05080c,transparent:true,alphaTest:0.42,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});\n"
    "    rim=new THREE.Mesh(new THREE.PlaneGeometry(W*1.045,H*1.045),rm);\n"
    "    rim.position.set(0,0,-0.02);\n"
    "    rim.renderOrder=-1;\n"
    "    plane.add(rim);\n"
    "  }",
    "  const rm=new THREE.MeshBasicMaterial({map:set.tex[0][0],color:0x07090f,transparent:true,alphaTest:0.42,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});\n"
    "  const rim=new THREE.Mesh(new THREE.PlaneGeometry(W*1.07,H*1.07),rm);\n"
    "  rim.position.set(0,0,-0.02);\n"
    "  rim.renderOrder=-1;\n"
    "  plane.add(rim);",
    'rim-all-chars')

# 2) الشخصيات القديمة (مش البطل) تتلوّن ليلي خفيف عشان تدخل في إضاءة المشهد
rep(
    "  const mat=new THREE.MeshBasicMaterial({map:set.tex[0][0],transparent:false,alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,color:0xffffff});",
    "  const mat=new THREE.MeshBasicMaterial({map:set.tex[0][0],transparent:false,alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,color:(isArt?0xffffff:0xf2f4f8)});",
    'night-tint')

open(P, 'w', encoding='utf-8').write(s)
print('applied,', len(s.encode()), 'bytes')
