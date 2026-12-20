#!/usr/bin/env python3
"""بناء ١٢: إخراج الحوار — الشخصية القريبة على تلث الكادر مش في نصه، والاتنين يبانوا.
+ تنعيم بقعة النور على الأرض عشان ما تتقريش كدايرة."""
P='index.html'
s=open(P,encoding='utf-8').read()
def rep(old,new,tag):
    global s
    assert s.count(old)==1,'%s: %d'%(tag,s.count(old))
    s=s.replace(old,new,1); print('ok',tag)

rep("""    CAM.focusYaw=face+Math.PI+0.42;
    CAM.dist=3.9;CAM.pitch=0.12;
    CAM.focus=new THREE.Vector3(PLAYER.pos.x+ax*0.42,1.42,PLAYER.pos.z+az*0.42);""",
    """    /* فوق كتف البطل: القريب على تلث الكادر، والبعيد في النص-اليمين */
    const ryaw=face+Math.PI+0.5;
    const rgx=-Math.cos(ryaw),rgz=Math.sin(ryaw);   /* اتجاه يمين الشاشة */
    CAM.focusYaw=ryaw;
    CAM.dist=4.2;CAM.pitch=0.12;
    CAM.focus=new THREE.Vector3(
      PLAYER.pos.x+ax*0.34+rgx*0.42,1.42,
      PLAYER.pos.z+az*0.34+rgz*0.42);""",
    'dialogue-composition')

rep("""  g.addColorStop(0.55,'rgba(255,255,255,0.16)');""",
    """  g.addColorStop(0.45,'rgba(255,255,255,0.20)');
  g.addColorStop(0.72,'rgba(255,255,255,0.06)');""",
    'pool-soft')
open(P,'w',encoding='utf-8').write(s)
print('ok')
