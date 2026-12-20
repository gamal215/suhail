#!/usr/bin/env python3
"""بناء ١٠: الواقفين على الرصيف بيقفوا على سطحه الصح — قبل كده كانوا على y=0
والظل بتاعهم مدفون جوّه الرصيف، فكانوا بيبانوا ملزوقين في الأرض من غير ظل."""
P='index.html'
s=open(P,encoding='utf-8').read()
old="""    ch.group.position.set(st.x,0,st.z);"""
new="""    ch.group.position.set(st.x,0,st.z);
    /* الواقف على رصيف: نرفعه لسطح الرصيف عشان ظله ما يغرقش جوّه الأرض */
    if(!STAND_Y.length){
      scene.traverse(function(o){
        if(o.isMesh&&o.geometry&&o.geometry.parameters&&Math.abs((o.geometry.parameters.height||0)-0.24)<0.001) STAND_Y.push(o);
      });
    }
    if(STAND_Y.length){
      const rc=new THREE.Raycaster(new THREE.Vector3(st.x,2.6,st.z),new THREE.Vector3(0,-1,0));
      const hit=rc.intersectObjects(STAND_Y,false);
      for(let hi=0;hi<hit.length;hi++){
        if(hit[hi].point.y>0.05&&hit[hi].point.y<0.4){ch.group.position.y=hit[hi].point.y;break;}
      }
    }"""
assert s.count(old)==1, s.count(old)
s=s.replace(old,new,1)
# مصفوفة مؤقتة للأسطح
old2="let FOLK_SPAWNED=false;"
assert s.count(old2)==1
s=s.replace(old2,"let FOLK_SPAWNED=false;\nconst STAND_Y=[];",1)
open(P,'w',encoding='utf-8').write(s)
print('ok stand-y')
