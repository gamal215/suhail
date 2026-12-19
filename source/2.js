/* ===== حارة غرب: ممر سكني بغسيل على الحبال وسلالم ===== */
function buildWestLane(){
  const xm=-7.8, xf=-19.8, z0=-66.0, z1=-60.0;
  const cz=(z0+z1)/2, L=Math.abs(xf-xm), W=z1-z0;
  const t=TEX_WALK.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,2);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(L,W),
    new THREE.MeshToonMaterial({map:t,color:0xb4a894,gradientMap:RAMP,side:THREE.DoubleSide}));
  fl.rotation.x=-Math.PI/2;fl.position.set((xm+xf)/2,0.035,cz);scene.add(fl);
  /* مصفاة صرف على الحيطة الشمالية */
  SOLID.box((xm+xf)/2,0.03,z0+0.55,L-0.8,0.05,0.42,C(0x2b3239));
  for(let k=0;k<10;k++) SOLID.box(xm-1.1-k*1.15,0.045,z0+0.55,0.16,0.055,0.36,C(0x1d2329));

  /* حيطة النهاية + الحيطة الشمالية */
  SOLID.box(xf-0.6,6.5,cz,1.2,13,W+3.0,C(0x504536));
  SOLID.box((xm+xf)/2,6.5,z0-0.6,L+1.4,13,1.2,C(0x4b4133));
  collide(xf-1.3,xf+0.1,z0-1.3,z1+1.3);
  collide(xm-1.0,xf-0.1,z0-1.3,z0-0.05);
  /* الحيطة الجنوبية: بلوكات مباني موجودة، بنقفل الفتحة بس */
  SOLID.box((xm+xf)/2,6.5,z1+0.6,L+1.4,13,1.2,C(0x4b4133));
  collide(xm-1.0,xf-0.1,z1+0.05,z1+1.3);

  /* بياض طيني دافي + كريمات على الحيطة الشمالية */
  SOLID.box((xm+xf)/2,1.0,z0+0.10,L,2.0,0.20,C(0x5f4f3c));
  SOLID.box((xm+xf)/2,2.10,z0+0.10,L,0.12,0.26,C(0x6d5a43));
  for(let k=0;k<11;k++) SOLID.box(xm-0.9-k*1.02,2.6,z0+0.14,0.07,5.0,0.10,C(0x2e2519));
  /* بقع رطوبة وطوب باين */
  for(let k=0;k<7;k++) SOLID.box(xm-1.4-k*1.5,1.3,z0+0.20,0.7,1.1,0.06,C(0x4e4132));

  /* سلّم خارجي طالع على الحيطة الشمالية */
  const sx0=xm-3.0;
  for(let k=0;k<9;k++){
    SOLID.box(sx0-0.9-k*0.42,0.22+k*0.26,z0+0.95,0.52,0.14,1.5,C(0x6b5a44));
  }
  SOLID.box(sx0-2.6,1.55,z0+1.72,4.2,0.10,0.10,C(0x6a563f));
  for(let k=0;k<6;k++) SOLID.box(sx0-0.9-k*0.7,1.0,z0+1.72,0.06,1.2,0.06,C(0x4a3b2a));

  /* حبال غسيل عبر الحارة: حبل ظاهر متهدّل والهدوم متدلّية منه */
  const ropeY=[3.62,3.94], ropeZ=[-1.6,0.9];
  for(let r=0;r<2;r++){
    const yy=ropeY[r], dz=ropeZ[r], segs=5;
    const xa=xm-0.15, xb=xf+0.15, span=(xa-xb)/segs;
    for(let k=0;k<segs;k++){
      const x0=xa-span*k, x1=x0-span, mid=(x0+x1)/2;
      const sag=0.13*Math.sin(Math.PI*((k+0.5)/segs));
      SOLID.box(mid,yy-sag,cz+dz,Math.abs(span)+0.04,0.075,0.075,C(0xa89c8c));
    }
    SOLID.box(xm-0.05,yy,cz+dz,0.26,0.12,0.12,C(0x5b5248));
    SOLID.box(xf+0.05,yy,cz+dz,0.26,0.12,0.12,C(0x5b5248));
  }
  const cloth=[0xb8563f,0x3f6a86,0xc9a04a,0x7d5a86,0xd9d2c4,0x4c7a5a];
  for(let k=0;k<9;k++){
    const cx=xm-1.6-k*1.35;
    const r=k%2, yy=ropeY[r], dz=ropeZ[r];
    const sag=0.13*Math.sin(Math.PI*((xm-0.15-cx)/Math.abs(xm-xf)));
    const ropeNow=yy-sag;
    const hh=0.58+(k%3)*0.13;
    SOLID.box(cx,ropeNow-0.04,cz+dz,0.09,0.09,0.09,C(0xd8d2c6));
    SOLID.box(cx,ropeNow-0.08-hh/2,cz+dz,0.58,hh,0.05,C(cloth[k%cloth.length]));
    SOLID.box(cx+0.20,ropeNow-0.08-hh*0.62,cz+dz,0.16,hh*0.5,0.045,C(cloth[k%cloth.length]).multiplyScalar(0.9));
    SOLID.box(cx-0.21,ropeNow-0.08-hh*0.40,cz+dz,0.14,hh*0.62,0.045,C(cloth[k%cloth.length]).multiplyScalar(1.08));
  }

  /* شغل ورشة: شيش حديد مفتوح بنور من جوه على الحيطة الشمالية */
  const wxx=xm-6.4;
  SOLID.box(wxx,1.45,z0+0.16,3.0,2.6,0.24,C(0x2a2f34));
  GLOWB.box(wxx,1.30,z0+0.34,2.5,1.9,0.06,C(0xffc078).multiplyScalar(0.85));
  for(let k=0;k<7;k++) SOLID.box(wxx-1.15+k*0.38,1.30,z0+0.40,0.07,1.9,0.05,C(0x3a4249));
  GLOWS.push(BP({x:wxx,y:1.6,z:z0+1.3,w:3.4,h:2.4,color:0xffb45c,rotY:0}));
  POOLS.push(BP({x:wxx,z:z0+1.5,r:2.4,color:0xffb45c,dim:0.16}));

  /* لمبات معلقة + بقع نور */
  for(const [lx,lz] of [[xm-4.2,cz-1.2],[xm-9.0,cz+1.1],[xm-13.4,cz-0.8]]){
    SOLID.box(lx,4.35,lz,0.05,0.55,0.05,C(0x1b1b1b));
    GLOWB.box(lx,4.02,lz,0.30,0.34,0.30,C(0xffca82).multiplyScalar(1.15));
    GLOWS.push(BP({x:lx,y:4.0,z:lz,w:5.0,h:4.0,color:0xffb45c,rotY:0}));
    POOLS.push(BP({x:lx,z:lz,r:2.6,color:0xffb45c,dim:0.18}));
  }

  /* شبابيك مطفية وشبابيك مولّعة على الحيطة الشمالية */
  for(let k=0;k<3;k++){
    const wx=xm-2.6-k*4.0;
    SOLID.box(wx,3.15,z0+0.16,1.35,1.15,0.20,C(0x17130f));
    if(k!==1){GLOWB.box(wx,3.15,z0+0.26,1.05,0.85,0.05,C(0xffc078).multiplyScalar(0.8));}
    SOLID.box(wx,2.42,z0+0.24,1.55,0.10,0.28,C(0x4a3d2e));
    /* مكيف فوق الشباك */
    SOLID.box(wx,3.95,z0+0.34,0.62,0.42,0.34,C(0x5a5a58));
  }

  /* كراكيب: كراتين، جراكن، عجل، اسطوانة غاز */
  for(let k=0;k<5;k++){
    SOLID.box(xm-2.2-k*0.75,0.30,z1-0.55,0.55,0.60,0.55,C(0x6b5238));
  }
  for(let k=0;k<3;k++){
    SOLID.box(xf+2.6+k*0.6,0.36,z1-0.8,0.45,0.72,0.45,C(0x8a6a3a));
  }
  for(let k=0;k<3;k++){
    const ty=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.13,6,10),
      new THREE.MeshToonMaterial({color:0x1e2226,gradientMap:RAMP}));
    ty.rotation.x=-Math.PI/2;ty.position.set(xf+4.6,0.14+k*0.20,z1-1.2);scene.add(ty);
  }
  SOLID.box(xf+1.9,0.44,z0+1.0,0.42,0.88,0.42,C(0x8d8a80));
  SOLID.box(xf+1.9,0.90,z0+1.0,0.24,0.10,0.24,C(0x6a6a63));

  /* بركة مية وبقعة زيت */
  const pud=new THREE.Mesh(new THREE.CircleGeometry(1.15,14),
    new THREE.MeshBasicMaterial({color:0x2b3a4a,transparent:true,opacity:0.55}));
  pud.rotation.x=-Math.PI/2;pud.position.set(xm-7.4,0.05,cz+1.0);scene.add(pud);

  /* باب خشب قديم في آخر الحارة */
  SOLID.box(xf+0.14,1.20,cz,0.20,2.4,1.5,C(0x4a3a2a));
  SOLID.box(xf+0.26,1.15,cz,0.10,2.10,1.2,C(0x2a2118));
  GLOWB.box(xf+0.30,0.10,cz,1.0,0.10,0.06,C(0xffc078).multiplyScalar(0.9));
  SOLID.box(xf+0.20,2.62,cz,0.26,0.10,1.8,C(0x3b3226));

  /* شباك مولّع على حيطة النهاية + لمبة قريبة من المدخل */
  SOLID.box(xf+0.14,3.30,cz-1.55,0.22,1.10,1.20,C(0x17130f));
  GLOWB.box(xf+0.26,3.30,cz-1.55,0.06,0.90,1.00,C(0xffc078).multiplyScalar(0.9));
  GLOWS.push(BP({x:xf+0.9,y:3.2,z:cz-1.55,w:2.6,h:2.4,color:0xffb45c,rotY:0}));
  SOLID.box(xf+0.20,2.62,cz-1.55,0.26,0.10,1.5,C(0x4a3d2e));
  SOLID.box(xm-11.0,4.30,cz+0.2,0.05,0.55,0.05,C(0x1b1b1b));
  GLOWB.box(xm-11.0,3.98,cz+0.2,0.28,0.32,0.28,C(0xffca82).multiplyScalar(1.15));
  GLOWS.push(BP({x:xm-11.0,y:3.9,z:cz+0.2,w:5.4,h:4.2,color:0xffb45c,rotY:0}));
  POOLS.push(BP({x:xm-11.0,z:cz+0.2,r:2.8,color:0xffb45c,dim:0.20}));
  GLOWS.push(BP({x:(xm+xf)/2,y:2.6,z:cz,w:Math.abs(xf-xm)+2,h:5.0,color:0x8fb0c8,rotY:0}));
  const laneL1=new THREE.PointLight(0xffb45c,2.4,15,2);laneL1.position.set(xm-4.6,3.85,cz+0.3);scene.add(laneL1);
  const laneL2=new THREE.PointLight(0xffc078,2.0,15,2);laneL2.position.set(xm-11.6,3.85,cz-0.2);scene.add(laneL2);
  const laneL3=new THREE.PointLight(0xffd6a0,1.6,12,2);laneL3.position.set(xm-16.6,3.4,cz+0.6);scene.add(laneL3);
  POOLS.push(BP({x:(xm+xf)/2,z:cz,r:5.2,color:0x7f9bb0,dim:0.10}));
  SOLID.box(xm-1.25,4.10,cz+0.9,0.05,0.50,0.05,C(0x1b1b1b));
  GLOWB.box(xm-1.25,3.80,cz+0.9,0.28,0.32,0.28,C(0xffca82).multiplyScalar(1.1));
  GLOWS.push(BP({x:xm-1.25,y:3.8,z:cz+0.9,w:4.4,h:3.6,color:0xffb45c,rotY:0}));
  POOLS.push(BP({x:xm-1.25,z:cz+0.9,r:2.3,color:0xffb45c,dim:0.16}));
}


