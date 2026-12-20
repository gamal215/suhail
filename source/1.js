/* ===== سُهيل — city (detail pass) ===== */
const COLLIDERS=[];
function collide(x0,x1,z0,z1){
  if(BT){
    const a=btX(x0,z0),b=btX(x1,z0),c=btX(x0,z1),d=btX(x1,z1);
    x0=Math.min(a.x,b.x,c.x,d.x);x1=Math.max(a.x,b.x,c.x,d.x);
    z0=Math.min(a.z,b.z,c.z,d.z);z1=Math.max(a.z,b.z,c.z,d.z);
  }
  COLLIDERS.push({x0:x0,x1:x1,z0:z0,z1:z1});
}

const SOLID=new Builder();
const KERB=new Builder();
const AWN=new Builder();
const AWN_SPANS=[];
/* مجسمات معلّقة صغيرة بتتلاشى لما الكاميرا تقرب منها (layer 3 = near-fade) */
const FADE_ITEMS=[];
function registerFade(mesh,mat,pts){
  if(BT&&pts) pts=pts.map(function(p){const q=btX(p.x,p.z);return {x:q.x,y:p.y,z:q.z};});
  mesh.layers.enable(3);
  FADE_ITEMS.push({mesh:mesh,mat:mat,pts:pts});
}
const GLOWB=new Builder();
const FAR=new Builder();
const SIGN_GROUP=new THREE.Group();
let SIGN_TARGET=null;
scene.add(SIGN_GROUP);

const SHOP_NAMES=['قهوة الليل','مطعم سُهيل','صيدلية القمر','بقالة الحارة','مكتبة الورق','حلاق الأسطى','فندق نجمة','شاي وقهوة','كشري التحرير','فطير مشلتت','سوق الليل','سينما النور','نودلز','عصير قصب','بيتزا','آيس كريم','تليفونات','خياط','مخبز الحارة','زهور'];
const SIGN_COLORS=[PAL.magenta,PAL.cyan,PAL.amber,PAL.violet,PAL.green,0xff6a4a,0xffd34d,0x7ad4ff];
let signIdx=0;
const GLOWS=[],POOLS=[],REFL=[],FLICKER=[];

/* طابع كل شارع */
let THEME_LIGHTS=null,THEME_SIGNS=null,THEME_NAMES=null,THEME_LAMP=null;
function setTheme(t){THEME_LIGHTS=t?t.lights:null;THEME_SIGNS=t?t.signs:null;THEME_NAMES=t?t.names:null;THEME_LAMP=t?(t.lamp||null):null;}
function SIGNPICK(i){const A=THEME_SIGNS||SIGN_COLORS;return A[((i%A.length)+A.length)%A.length];}
function NAMEPICK(i){const A=THEME_NAMES||SHOP_NAMES;return A[((i%A.length)+A.length)%A.length];}
const THEMES={
  market:{lamp:0xffc46a,lights:[0xffb463,0xffc98a,0xffd9a0],signs:[0xffd34d,0xff6a4a,0x8fd6ff,0x7ad4ff],
    names:['سوق الخضار','فاكهة العم','عطارة الحاج','سمك طازة','لحمة بلدي','خضار وفاكهة','بيض ولبن','عصير قصب','مخللات','عطارة']},
  food:{lamp:0xff8f52,lights:[0xff9a4a,0xffb463,0xff8a5a],signs:[0xff6a4a,0xffd34d,0xff9a4a,0xffb0c0],
    names:['كشري التحرير','فطير مشلتت','مشويات الشيف','شاورما','حلواني','كشك الشاي','سندوتشات','فول وطعمية','بسبوسة','أكلة بيت']},
  quiet:{lamp:0xbcd8ff,lights:[0x9fd8ff,0xffd9a0,0xc9e0ff],signs:[0x9fd8ff,0xd8e4ea,0xa9c9ff],
    names:['بقالة الحارة','صيدلية','مكتبة','حلاق','خياط','مغسلة','كوافير','تليفونات']}
};

const FOG_COL=0x0a1820;
const FACADES=[0x3b4d63,0x43536b,0x4a3f59,0x3a5450,0x4c4660,0x40525f,0x364657];
const DARKMETAL=C(0x151b21);
const GLASS=C(0x0a141b);

/* ---------- neon sign ---------- */
function addSign(text,x,y,z,color,vertical,size){
  const t=neonTex(text,color);
  const wUnits=(size||1)*(0.55+0.155*text.length);
  const hUnits=(size||1)*0.95;
  const geo=new THREE.PlaneGeometry(vertical?hUnits:wUnits,vertical?wUnits:hUnits);
  const mat=new THREE.MeshBasicMaterial({map:t.tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z);
  m.rotation.set(0,x>0?-Math.PI/2:Math.PI/2,vertical?-Math.PI/2:0);
  (SIGN_TARGET||SIGN_GROUP).add(m);
  const gw=vertical?hUnits*1.5:wUnits*1.18,gh=vertical?wUnits*1.1:hUnits*1.45;
  GLOWS.push(BP({x:x+(x>0?-0.15:0.15),y:y,z:z,w:gw,h:gh,color:color,rotY:x>0?-Math.PI/2:Math.PI/2}));
  REFL.push(BP({x:x+(x>0?-1.8:1.8),z:z,w:(vertical?hUnits:wUnits)*1.1,len:6.5,color:color}));
  if(Math.random()<0.25) FLICKER.push(m);
}

function addBladeSign(text,x,y,z,color,dir,size){
  const t=neonTex(text,color);
  const w=(size||1)*(0.55+0.155*text.length);
  const h=(size||1)*0.95;
  const geo=new THREE.PlaneGeometry(w,h);
  const mat=new THREE.MeshBasicMaterial({map:t.tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,side:THREE.DoubleSide});
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z);
  m.rotation.set(0,dir>0?0:Math.PI,0);
  (SIGN_TARGET||SIGN_GROUP).add(m);
  GLOWS.push(BP({x:x,y:y,z:z,w:w*2.0,h:h*2.6,color:color,rotY:dir>0?0:Math.PI}));
  POOLS.push(BP({x:x,z:z+dir*1.6,r:3.2,color:color,dim:0.12}));
  /* bracket */
  SOLID.box(x,y+0.75,z,0.08,0.08,0.9,C(0x1a2026));
}

/* ---------- one building ---------- */
function addBuilding(side,z,w,d,h,baseCol){
  /* الحارة القديمة لازم تفضل فاضية: مفيش مبنى ياخد مكانها */
  if(!BT && side>0 && !params.has('noalley') && (z+w/2)>25.0 && (z-w/2)<30.4) return;
  /* حارة غرب: مبنى الشارع الرئيسي ميحطش فوقها */
  if(!BT && side<0 && !params.has('nowlane') && (z+w/2)>-66.0 && (z-w/2)<-60.0) return;
  const fx=side*7.8;          /* facade plane */
  const cx=side*(7.8+d/2);
  const cz=z;
  const s=side;
  const base=C(baseCol);
  const detail=z>-86;
  const F=(off)=>fx-s*off;    /* offset toward the street */

  SOLID.box(cx,h/2,cz,d,h,w,base);
  collide(Math.min(cx-d/2,cx+d/2),Math.max(cx-d/2,cx+d/2),cz-w/2,cz+w/2);
  SOLID.box(cx,h+0.3,cz,d+0.16,0.6,w+0.16,base.clone().multiplyScalar(1.12));

  /* ---------- ground floor: open shopfront ---------- */
  const shopW=w-1.2;
  const bays=Math.max(2,Math.round(shopW/2.5));
  const bayW=shopW/bays;
  const lightCol=THEME_LIGHTS?pick(THEME_LIGHTS):(Math.random()<0.86?(Math.random()<0.5?0xffb463:0xffd9a0):(Math.random()<0.5?0x8fd6ff:0xa9ffe0));
  const z0=cz-shopW/2;

  /* back wall of the shop */
  SOLID.box(F(0.10),1.95,cz,0.20,3.9,shopW,C(0x15110d));
  /* warm interior wash */
  GLOWB.planeX(F(0.16),1.95,cz,shopW-0.3,3.5,C(lightCol).multiplyScalar(0.95),-s);
  /* شرايط نور جوه المحل: سقف + أرضية بتعكس */
  GLOWB.box(F(0.30),3.58,cz,0.12,0.10,shopW-0.55,C(lightCol).multiplyScalar(1.15));
  GLOWB.planeY(F(0.34),0.06,cz,0.55,shopW-0.5,C(lightCol).multiplyScalar(0.45));

  for(let i=0;i<=bays;i++){
    const mz=z0+bayW*i;
    SOLID.box(F(0.16),1.95,mz,0.30,3.9,0.20,DARKMETAL);
  }
  for(let i=0;i<bays;i++){
    const bz=z0+bayW*(i+0.5);
    const isDoor=(i===Math.floor(bays/2)&&Math.random()<0.75);
    if(isDoor){
      const dcol=C(pick([0x1d3b4a,0x3a2430,0x243a2c,0x2b2f44]));
      SOLID.box(F(0.28),1.30,bz,0.22,2.62,1.22,C(0x070b10));
      SOLID.box(F(0.34),1.22,bz,0.12,2.32,1.00,dcol);
      SOLID.box(F(0.42),1.22,bz-0.47,0.07,2.34,0.11,dcol.clone().multiplyScalar(1.4));
      SOLID.box(F(0.42),1.22,bz+0.47,0.07,2.34,0.11,dcol.clone().multiplyScalar(1.4));
      SOLID.box(F(0.42),2.44,bz,0.08,0.12,1.12,dcol.clone().multiplyScalar(1.4));
      GLOWB.planeX(F(0.44),1.98,bz,0.34,0.30,C(lightCol).multiplyScalar(0.6),-s);
      SOLID.box(F(0.45),1.02,bz+0.31,0.08,0.08,0.08,C(0xc8b070));
    }else if(detail){
      /* counter + shelves + lamp */
      SOLID.box(F(0.52),0.85,bz,0.55,0.85,bayW*0.72,C(0x5a4430));
      SOLID.box(F(0.44),1.35,bz,0.30,0.10,bayW*0.72,C(0x7a5e3c));
      for(let k=0;k<3;k++){
        SOLID.box(F(0.30),1.15+k*0.55,bz,0.14,0.07,bayW*0.62,C(0x4a3826));
        GLOWB.box(F(0.41),1.15+k*0.55,bz,0.05,0.06,bayW*0.55,C(lightCol).multiplyScalar(1.05));
        /* بضاعة على الرف */
        for(let g=0;g<3;g++){
          const gz=bz-bayW*0.24+g*bayW*0.24;
          SOLID.box(F(0.36),1.30+k*0.55,gz,0.12,0.24,bayW*0.14,C(pick([0xc94f6d,0xd8cf9a,0x5ac98a,0x4f9bc9,0xe0b070,0x9a7fc9])));
        }
      }
      GLOWB.sphere(F(0.40),3.15,bz,0.085,C(lightCol),6);
      GLOWS.push(BP({x:F(0.5),y:3.1,z:bz,w:1.4,h:1.2,color:lightCol,rotY:0}));
    }
  }
  /* top fascia of the shop */
  SOLID.box(F(0.22),4.05,cz,0.42,0.34,shopW+0.5,C(0x0b1015));
  /* غسيل دافي على الحيطة فوق المحل */
  GLOWB.planeX(F(0.03),5.05,cz,shopW+0.6,1.55,C(lightCol).multiplyScalar(0.10),-s);

  /* sign board */
  const boardW=shopW*0.92;
  const nm=NAMEPICK(signIdx);
  const colr=SIGNPICK(signIdx);
  signIdx++;
  /* لوحة بلون وخلفية، معلّقة على الحيطة */
  SOLID.box(F(0.34),3.52,cz,0.32,1.08,boardW,C(colr).multiplyScalar(0.15));
  SOLID.box(F(0.53),3.52,cz,0.08,0.88,boardW*0.96,C(0x060a0e));
  SOLID.box(F(0.30),2.94,cz,0.40,0.10,boardW,C(0x0b1015));
  const vertical=(Math.random()<0.28);
  if(vertical){
    addSign(nm,F(0.64),5.05,cz+w/2-1.0,colr,true,1.0);
  }else{
    addSign(nm,F(0.64),3.52,cz,colr,false,Math.min(1.45,boardW/1.9));
  }
  /* projecting blade sign, visible down the street */
  {
    const dir=Math.random()<0.5?1:-1;
    /* لافتات بارزة على طول الشارع: دي اللي بتتشاف وانت ماشي */
    addBladeSign(NAMEPICK(signIdx+5),F(1.15),3.9+Math.random()*1.0,cz+(dir>0?w*0.34:-w*0.34),SIGNPICK(signIdx+3),dir,1.55+Math.random()*0.35);
    addBladeSign(NAMEPICK(signIdx+11),F(1.15),5.4+Math.random()*1.1,cz+(dir>0?-w*0.28:w*0.28),SIGNPICK(signIdx+6),-dir,1.3+Math.random()*0.35);
    if(Math.random()<0.62){
      addBladeSign(NAMEPICK(signIdx+15),F(1.15),6.3+Math.random()*1.0,cz+(dir>0?w*0.18:-w*0.18),SIGNPICK(signIdx+9),dir,1.1+Math.random()*0.4);
    }
  }
  /* neon underline on the fascia */
  GLOWB.box(F(0.46),4.24,cz,0.07,0.07,boardW,C(colr).multiplyScalar(1.0));
  POOLS.push(BP({x:F(1.8),z:cz,r:4.6,color:lightCol,dim:0.14}));

  /* awning: سطح مائل على عمودين */
  if(!(typeof params!=='undefined'&&params.has('noawning'))&&Math.random()<0.6){
    const _ap=btX(s*6.4,cz);AWN_SPANS.push({x:_ap.x,y:4.4,z:_ap.z});
    const aw1=C(Math.random()<0.5?0x6e2430:0x1d403e);
    const aw2=aw1.clone().multiplyScalar(1.34);
    const awU=aw1.clone().multiplyScalar(0.5);
    const stripes=Math.max(3,Math.round(shopW/1.15));
    const sw=shopW/stripes;
    for(let k=0;k<3;k++){
      const off=0.62+k*0.46, ay=4.64-k*0.17;
      for(let i=0;i<stripes;i++){
        AWN.box(F(off),ay,cz-shopW/2+sw*(i+0.5),0.48,0.085,sw*0.97,i%2?aw1:aw2);
      }
    }
    /* valance على الحرف الخارجي */
    AWN.box(F(2.02),4.05,cz,0.09,0.38,shopW,awU);
    /* عمودين بينزلوا على الرصيف */
    for(const sgn of [-1,1]){
      SOLID.cyl(F(1.95),2.02,cz+sgn*(shopW/2-0.5),0.05,4.02,C(0x1a2026),6);
    }
  }

  /* ---------- upper floors ---------- */
  const floorH=2.9;
  const floors=Math.max(1,Math.floor((h-5.0)/floorH));
  const cols=Math.max(1,Math.round((w-2.2)/2.15));
  const zStart=cz-(cols-1)*2.15/2;
  for(let f=0;f<floors;f++){
    const fy=5.0+f*floorH;
    if(fy>h-1.3) break;
    SOLID.box(F(0.07),fy-0.5,cz,0.24,0.18,w-0.6,base.clone().multiplyScalar(1.55));
    /* أعمدة ناتئة بين الشبابيك: بتقري الواجهة من بعيد */
    for(let c3=0;c3<=cols;c3++){
      const pz=zStart-1.075+c3*2.15;
      if(pz>cz+w/2-0.3||pz<cz-w/2+0.3) continue;
      SOLID.box(F(0.07),fy+0.62,pz,0.26,floorH-0.45,0.34,base.clone().multiplyScalar(1.16));
    }
    for(let c2=0;c2<cols;c2++){
      const wz=zStart+c2*2.15;
      const wy=fy+0.85;
      /* شبابيك بمقاسات مختلفة */
      const ww=1.18+Math.random()*0.46, wh=1.28+Math.random()*0.60;
      SOLID.box(F(0.05),wy,wz,0.10,wh+0.26,ww+0.20,base.clone().multiplyScalar(1.30));
      SOLID.box(F(0.11),wy,wz,0.14,wh+0.10,ww+0.06,base.clone().multiplyScalar(0.42));
      SOLID.planeX(F(0.04),wy,wz,ww,wh,C(0x05080b),-s);
      const lit=Math.random();
      if(lit<0.93){
        const wc=Math.random()<0.72?0xffb45c:(Math.random()<0.5?0xffd9a0:0x9fd8ff);
        const dim=0.75+Math.random()*0.45;
        /* هالة دافية على الحيطة حوالين الشباك */
        GLOWB.planeX(F(0.20),wy,wz,ww+0.55,wh+0.50,C(wc).multiplyScalar(0.26),-s);
        GLOWB.planeX(F(0.24),wy,wz,ww-0.06,wh-0.04,C(wc).multiplyScalar(dim),-s);
        /* قضيب الشباك */
        SOLID.box(F(0.28),wy,wz,0.05,0.05,ww-0.08,C(0x141a20));
        if(Math.random()<0.35) SOLID.planeX(F(0.29),wy,wz+ww*0.26,0.42,wh-0.1,C(0x1b2733),-s);
      }else{
        SOLID.planeX(F(0.22),wy,wz,ww-0.06,wh-0.04,C(0x0a1014),-s);
      }
      SOLID.box(F(0.20),wy-wh/2-0.12,wz,0.40,0.12,ww+0.14,base.clone().multiplyScalar(1.45));
      /* مظلة صغيرة فوق الشباك */
      if(Math.random()<0.55){
        SOLID.box(F(0.26),wy+wh/2+0.16,wz,0.50,0.09,ww+0.26,base.clone().multiplyScalar(1.52));
        SOLID.box(F(0.48),wy+wh/2+0.08,wz,0.10,0.10,ww+0.26,base.clone().multiplyScalar(1.30));
      }
      /* قضبان حديد على بعض الشبابيك */
      if(Math.random()<0.3){
        for(let g=-2;g<=2;g++) SOLID.box(F(0.19),wy,wz+g*ww*0.19,0.05,wh-0.1,0.035,C(0x1c242c));
      }
      if(Math.random()<0.3) SOLID.box(F(0.20),wy-0.75,wz-0.60,0.34,0.05,0.20,base.clone().multiplyScalar(1.6));
      if(Math.random()<0.52&&detail){
        const acy=wy-1.18,acz=wz+0.25;
        SOLID.box(F(0.34),acy,acz,0.55,0.42,0.72,C(0x3a4248));
        SOLID.box(F(0.34),acy-0.03,acz,0.58,0.28,0.58,C(0x2b3238));
        for(let gr=0;gr<3;gr++) SOLID.box(F(0.63),acy-0.09+gr*0.09,acz,0.03,0.028,0.50,C(0x1b2126));
        SOLID.cyl(F(0.62),acy,acz,0.16,0.05,C(0x20262b),8);
        SOLID.cyl(F(0.22),acy-0.62,acz-0.34,0.028,1.05,C(0x1a2026),5);
      }
      if(f%2===1&&Math.random()<0.5&&detail){
        SOLID.box(F(0.70),wy-1.05,wz,1.25,0.12,1.75,base.clone().multiplyScalar(0.9));
        for(let k=-1;k<=1;k++) SOLID.box(F(1.28),wy-0.62,wz+k*0.62,0.06,0.72,0.06,C(0x3a444c));
        SOLID.box(F(1.28),wy-0.28,wz,0.08,0.07,1.75,C(0x3a444c));
        if(Math.random()<0.45){
          SOLID.planeX(F(1.22),wy-0.62,wz-0.36,0.36,0.52,C(pick([0xc94f6d,0x4f9bc9,0xd8cf9a])),-s);
          SOLID.planeX(F(1.22),wy-0.58,wz+0.30,0.30,0.44,C(pick([0x8a6fc9,0x5ac98a])),-s);
        }
      }
    }
  }

  /* drainpipe + neon rim */
  if(detail){
    SOLID.cyl(F(0.18),Math.min(h*0.55,7),cz+w/2-0.4,0.07,Math.min(h-1,12),C(0x1a2026),6);
    if(Math.random()<0.4){
      const rimCol=pick([PAL.magenta,PAL.cyan,PAL.violet,PAL.amber]);
      GLOWB.box(F(0.10),5.2+(h-5.2)/2,cz+w/2-0.08,0.05,Math.max(1.5,h-5.6),0.05,C(rimCol).multiplyScalar(0.8));
    }
  }

  /* rooftop clutter */
  if(detail){
    const tx=cx+rnd(-d*0.22,d*0.22),tz=cz+rnd(-w*0.28,w*0.28);
    if(Math.random()<0.85){
      SOLID.cyl(tx,h+1.05,tz,0.66,1.3,C(0x39424a),9);
      SOLID.box(tx,h+0.42,tz,0.9,0.8,0.9,C(0x252c33));
    }
    if(Math.random()<0.5) SOLID.box(cx+rnd(-d*0.25,d*0.25),h+0.8,cz+rnd(-w*0.3,w*0.3),1.1,0.75,1.5,C(0x333c44));
    if(h>13&&Math.random()<0.55){
      SOLID.box(cx,h+1.9,cz,0.1,3.8,0.1,C(0x1b2228));
      GLOWB.box(cx,h+3.85,cz,0.24,0.24,0.24,C(0xff3a3a));
      GLOWS.push(BP({x:cx,y:h+3.85,z:cz,w:1.4,h:1.4,color:0xff3a3a,rotY:0}));
    }
  }
}

/* ---------- street life: plants, crates, chairs, warm spill ---------- */
/* ---------- الميدان: نافورة + برج ساعة + كشك ---------- */
function buildPlaza(){
  const z0=-52,z1=-72,x0=8.0,x1=21.0,cz=(z0+z1)/2;
  const tx=TEX_WALK.clone();tx.needsUpdate=true;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.repeat.set(13,20);
  const pm=new THREE.MeshToonMaterial({map:tx,color:0x707d8a,gradientMap:RAMP,side:THREE.DoubleSide});
  const pv=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z0-z1),pm);
  pv.rotation.x=-Math.PI/2;pv.position.set((x0+x1)/2,0.05,cz);scene.add(pv);
  const ring=new THREE.Mesh(new THREE.RingGeometry(3.0,3.6,28),new THREE.MeshBasicMaterial({color:0x6d7b88,side:THREE.DoubleSide,toneMapped:false}));
  ring.rotation.x=-Math.PI/2;ring.position.set(14.5,0.06,cz);scene.add(ring);

  SOLID.box(24.5,9,cz,7,18,21,C(0x3b4d63));
  for(let i=0;i<4;i++)for(let f=0;f<3;f++){
    if(Math.random()<0.55) GLOWB.planeX(20.94,4.6+f*3.0,cz-7+i*4.2,1.2,1.5,C(0xffb45c).multiplyScalar(0.9),-1);
  }
  /* حيطة قصيرة ورا الساحة + واجهة دافية تحتها */
  for(const wz of [z0+0.7,z1-0.7]){
    SOLID.box((x0+x1)/2,2.4,wz,13,4.8,1.4,C(0x3a4b5c));
    SOLID.box((x0+x1)/2,4.9,wz,13.4,0.3,1.7,C(0x4a5c6e));
    const fz=wz>cz?wz-0.75:wz+0.75;
    GLOWB.box((x0+x1)/2,1.6,fz,12.2,1.7,0.07,C(0xffb45c).multiplyScalar(0.42));
    for(let k=0;k<5;k++) SOLID.box(9.6+k*2.6,0.55,fz,0.14,1.1,0.14,C(0x1a2026));
  }
  addLamp(10.2,cz-7.2,-1);
  addLamp(18.6,cz+7.2,1);

  const fx=14.5;
  SOLID.cyl(fx,0.28,cz,2.9,0.56,C(0x4a5560),8);
  SOLID.cyl(fx,0.60,cz,2.55,0.20,C(0x39434d),8);
  /* حرف النافورة لمّاع + تموّجات على وش الميه */
  const rim=new THREE.Mesh(new THREE.RingGeometry(2.56,2.88,30),new THREE.MeshBasicMaterial({color:0xa8bfcf,side:THREE.DoubleSide,toneMapped:false}));
  rim.rotation.x=-Math.PI/2;rim.position.set(fx,0.71,cz);scene.add(rim);
  GLOWB.planeY(fx,0.64,cz,2.4,2.4,C(0x3f8fb0).multiplyScalar(0.85));
  for(let i=0;i<3;i++){
    const rr=new THREE.Mesh(new THREE.RingGeometry(0.52+i*0.60,0.66+i*0.60,26),new THREE.MeshBasicMaterial({color:0xcdf2ff,side:THREE.DoubleSide,toneMapped:false,transparent:true,opacity:0.34-i*0.09}));
    rr.rotation.x=-Math.PI/2;rr.position.set(fx,0.665,cz);scene.add(rr);
  }
  SOLID.cyl(fx,1.05,cz,0.42,1.2,C(0x4a5560),8);
  SOLID.cyl(fx,1.72,cz,0.95,0.16,C(0x556170),8);
  const rim2=new THREE.Mesh(new THREE.RingGeometry(0.86,0.99,26),new THREE.MeshBasicMaterial({color:0xb9dfe9,side:THREE.DoubleSide,toneMapped:false}));
  rim2.rotation.x=-Math.PI/2;rim2.position.set(fx,1.83,cz);scene.add(rim2);
  GLOWB.planeY(fx,1.82,cz,0.85,0.85,C(0x7fd4ee).multiplyScalar(0.9));
  for(const a of [0.3,1.9,3.5,5.1]){
    GLOWB.box(fx+Math.cos(a)*0.17,1.55,cz+Math.sin(a)*0.17,0.05,0.52,0.05,C(0xcdf2ff).multiplyScalar(0.9));
  }
  GLOWB.sphere(fx,2.05,cz,0.16,C(0xa8ecff),6);
  GLOWS.push(BP({x:fx,y:1.9,z:cz,w:7.0,h:6.0,color:0x7fd4ee,rotY:0}));
  POOLS.push(BP({x:fx,z:cz,r:9.0,color:0x7fd4ee,dim:0.20}));
  collide(fx-3.0,fx+3.0,cz-3.0,cz+3.0);

  const tx2=x1-1.6,tz2=z1+2.6;
  SOLID.box(tx2,7.0,tz2,2.8,14,2.8,C(0x3f4a58));
  SOLID.box(tx2,14.2,tz2,3.3,0.5,3.3,C(0x556170));
  SOLID.box(tx2,14.9,tz2,0.6,1.1,0.6,C(0x556170));
  SOLID.box(tx2-1.45,10.2,tz2,0.10,2.7,2.7,C(0xfff2d0));
  SOLID.box(tx2-1.52,10.2,tz2,0.06,0.16,2.2,C(0x2a3138));
  SOLID.box(tx2-1.52,10.2,tz2,0.06,2.2,0.14,C(0x2a3138));
  GLOWS.push(BP({x:tx2-1.8,y:10.2,z:tz2,w:5.0,h:5.0,color:0xfff2d0,rotY:Math.PI/2}));
  collide(tx2-1.5,tx2+1.5,tz2-1.5,tz2+1.5);

  const kx=10.6,kz=z0-1.2;
  SOLID.box(kx,1.25,kz,2.6,2.5,2.2,C(0x2f3a46));
  SOLID.box(kx,2.65,kz,3.2,0.18,2.8,C(0x1d3a3a));
  SOLID.box(kx,1.45,kz-1.14,2.3,1.1,0.10,C(0x0a1116));
  GLOWB.box(kx,1.45,kz-1.20,2.0,0.85,0.05,C(0xffc98a).multiplyScalar(0.95));
  SOLID.box(kx,0.95,kz-1.25,2.5,0.14,0.5,C(0x5a4430));
  GLOWB.sphere(kx,2.42,kz-1.0,0.10,C(0xffd9a0),6);
  GLOWS.push(BP({x:kx,y:1.7,z:kz-1.3,w:4.2,h:3.2,color:0xffb45c,rotY:0}));
  POOLS.push(BP({x:kx,z:kz-2.2,r:5.0,color:0xffb45c,dim:0.26}));
  collide(kx-1.4,kx+1.4,kz-1.3,kz+1.3);

  for(const p of [[11.4,cz-4.6],[17.6,cz-4.6],[11.4,cz+4.6],[17.6,cz+4.6]]){
    addBench(p[0],p[1]);
  }
  addPlanter(10.4,cz+6.6); addPlanter(18.4,cz+6.6);
  addBin(19.6,cz-6.4);
  /* بسطتين دافيتين في الساحة */
  for(const st of [[10.1,cz+1.4,0xffb45c],[19.1,cz-1.8,0xffd0a0]]){
    const [sx,sz,sc]=st;
    SOLID.box(sx,0.62,sz,2.0,1.24,1.5,C(0x3a2f2a));
    SOLID.box(sx,1.32,sz,2.3,0.14,1.8,C(0x5a4430));
    GLOWB.box(sx,0.86,sz-0.78,1.7,0.52,0.05,C(sc).multiplyScalar(0.95));
    SOLID.box(sx,2.05,sz,2.4,0.12,1.9,C(0x8a2f3a));
    for(const p of [[-1.1,-0.85],[1.1,-0.85],[-1.1,0.85],[1.1,0.85]]){
      SOLID.box(sx+p[0],1.6,sz+p[1],0.08,1.0,0.08,C(0x1a2026));
    }
    GLOWB.sphere(sx,1.9,sz,0.10,C(0xffd9a0),6);
    GLOWS.push(BP({x:sx,y:1.6,z:sz,w:3.6,h:2.8,color:sc,rotY:0}));
    POOLS.push(BP({x:sx,z:sz+1.2,r:4.2,color:sc,dim:0.24}));
    collide(sx-1.15,sx+1.15,sz-0.9,sz+0.9);
  }
  const ly=6.2;
  for(let k=0;k<=8;k++){
    const t=k/8, lx=lerp(tx2-1.2,kx+1.0,t), lz=lerp(tz2,kz+0.6,t);
    const sag=Math.sin(t*Math.PI)*0.7;
    GLOWB.sphere(lx,ly-sag-0.18,lz,0.085,C(k%2?0xffd9a0:0xffb45c),6);
  }
}

function crossDetail(){
  const man=manholeTex();
  /* برك ميه على الشوارع المتقاطعة */
  const pt2=puddleTex();
  for(const cz of [-30,-97]){
    for(const side of [-1,1]){
      for(const off of [-1.7,1.9]){
        const p=new THREE.Mesh(new THREE.PlaneGeometry(rnd(2.2,4.4),rnd(1.3,2.6)),
          new THREE.MeshBasicMaterial({map:pt2,transparent:true,opacity:1.0,depthWrite:false,toneMapped:false}));
        p.rotation.x=-Math.PI/2;p.rotation.z=Math.random()*Math.PI;
        p.position.set(side*rnd(12,46),0.016,cz+off);scene.add(p);
      }
    }
  }
  for(const cz of [-30,-97]){
    for(const side of [-1,1]){
      for(let x=8;x<56;x+=5.2){
        const px=side*x;
        /* بلاعة */
        if(Math.random()<0.55){
          const disc=new THREE.Mesh(new THREE.CircleGeometry(0.44,20),new THREE.MeshToonMaterial({map:man,gradientMap:RAMP}));
          disc.rotation.x=-Math.PI/2;disc.position.set(px,0.012,cz+rnd(-3.0,3.0));scene.add(disc);
        }
        /* رقعة أسفلت */
        SOLID.box(px+rnd(-2.2,2.2),0.008,cz+rnd(-3.0,3.0),rnd(0.9,2.0),0.014,rnd(0.8,1.6),C(0x2a3742));
        /* خط حدود الأسفلت مع الرصيف */
        for(const s2 of [-1,1]){
          GLOWB.planeY(px,0.02,cz+s2*4.62,4.0,0.13,C(0x8e9aa4).multiplyScalar(0.5));
        }
        /* صفاية عند الرصيف */
        if(Math.random()<0.4){
          const sz=cz+(Math.random()<0.5?-1:1)*4.15;
          SOLID.box(px,0.018,sz,0.78,0.03,0.34,C(0x0d1318));
          for(let k=0;k<3;k++) SOLID.box(px,0.035,sz-0.2+k*0.2,0.66,0.02,0.05,C(0x3a444e));
        }
        /* زبالة صغيرة */
        if(Math.random()<0.75){
          SOLID.box(px+rnd(-3.6,3.6),0.02,cz+(Math.random()<0.5?-1:1)*rnd(3.3,4.3),rnd(0.12,0.22),0.02,rnd(0.14,0.26),C(0xb9b3a4));
        }
      }
    }
  }
}

function streetLife(){
  const greens=[0x2c4a33,0x35543a,0x27402e];
  for(const side of [-1,1]){
    for(let z=72;z>-120;z-=rnd(9,15)){
      if(z<-14&&z>-46) continue;
      if(z<-84&&z>-110) continue;
      const x=side*6.25;
      const k=Math.random();
      if(k<0.34){
        /* شتلة: أصيص + عشب */
        SOLID.box(x,0.32,z,0.55,0.64,0.55,C(0x3a2f26));
        SOLID.box(x,0.68,z,0.62,0.10,0.62,C(0x2a231c));
        for(let i=0;i<4;i++){
          const a=Math.random()*6.28,rr=rnd(0.05,0.22);
          SOLID.box(x+Math.cos(a)*rr,0.86+rnd(0,0.3),z+Math.sin(a)*rr,0.10,rnd(0.3,0.7),0.10,C(pick(greens)));
        }
        collide(x-0.35,x+0.35,z-0.35,z+0.35);
      }else if(k<0.62){
        /* كراتين متراكمة */
        const n=1+Math.floor(Math.random()*3);
        for(let i=0;i<n;i++) SOLID.box(x+rnd(-0.2,0.2),0.19+i*0.36,z+rnd(-0.2,0.2),0.62,0.34,0.55,C(pick([0x5a4632,0x4a3a2a,0x63523c])));
        collide(x-0.4,x+0.4,z-0.4,z+0.4);
      }else if(k<0.82){
        /* كرسي وطرابيزة بلاستيك */
        for(const dz of [-0.75,0.75]){
          SOLID.box(x,0.24,z+dz,0.44,0.06,0.44,C(pick([0x2f6f8a,0x8c2b3a,0x3a6b4a])));
          SOLID.box(x-0.18,0.44,z+dz,0.06,0.44,0.42,C(0x1d262c));
        }
        SOLID.box(x,0.44,z,0.5,0.06,0.7,C(0x2a3138));
        SOLID.cyl(x,0.22,z,0.05,0.44,C(0x1d262c),5);
        collide(x-0.4,x+0.4,z-1.0,z+1.0);
      }else{
        /* صندوق زبالة + شوال */
        SOLID.box(x,0.42,z,0.62,0.84,0.62,C(0x22303a));
        SOLID.box(x,0.86,z,0.66,0.06,0.66,C(0x2d3d48));
        SOLID.box(x-0.55,0.26,z+0.2,0.42,0.5,0.4,C(0x1a222a));
        collide(x-0.45,x+0.45,z-0.45,z+0.45);
      }
      /* نور دافي من المحلات على الرصيف */
      if(Math.random()<0.7) POOLS.push({x:x-side*1.4,z:z,r:3.0,color:0xffb45c,dim:0.13});
    }
  }
}

/* ---------- ground ---------- */
function buildGround(){
  const roadMat=new THREE.MeshToonMaterial({map:TEX_ASPHALT,color:0x8298a8,gradientMap:RAMP,side:THREE.DoubleSide});
  const walkMat=new THREE.MeshToonMaterial({map:TEX_WALK,color:0xb8c2cc,gradientMap:RAMP,side:THREE.DoubleSide});
  const curbMat=new THREE.MeshToonMaterial({color:0x2c343c,gradientMap:RAMP});
  TEX_ASPHALT.repeat.set(3.0,48);
  TEX_WALK.repeat.set(3,70);

  const road=new THREE.Mesh(new THREE.PlaneGeometry(9,240),roadMat);
  road.rotation.x=-Math.PI/2;road.position.set(0,0,-30);
  road.name='road';
  scene.add(road);

  const cross=new THREE.Mesh(new THREE.PlaneGeometry(120,9),roadMat);
  cross.rotation.x=-Math.PI/2;cross.position.set(0,0.004,-30);
  scene.add(cross);

  for(const s of [-1,1]){
    const wlk=new THREE.Mesh(new THREE.BoxGeometry(3.2,0.24,240),curbMat);
    wlk.position.set(s*6.4,0.12,-30);
    wlk.name='walk';
    scene.add(wlk);
    const wtop=new THREE.Mesh(new THREE.PlaneGeometry(3.2,240),walkMat);
    wtop.rotation.x=-Math.PI/2;wtop.position.set(s*6.4,0.243,-30);
    scene.add(wtop);
    KERB.box(s*4.80,0.13,-30,0.20,0.26,240,C(0x333c45));
    KERB.box(s*4.68,0.012,-30,0.12,0.02,240,C(0x39434b));
    const wlk2=new THREE.Mesh(new THREE.BoxGeometry(120,0.24,4.4),curbMat);
    wlk2.position.set(0,0.12,-36.3);
    scene.add(wlk2);
  }

  /* lane markings */
  for(let z=78;z>-130;z-=7.5){
    if(z<-23&&z>-37) continue;
    GLOWB.planeY(0,0.022,z,0.14,3.6,C(0xa8b6bf).multiplyScalar(0.55));
  }
  for(let i=-3;i<=3;i++){
    GLOWB.planeY(i*1.1,0.026,-26.4,0.6,3.4,C(0xc9d4d8).multiplyScalar(0.6));
    GLOWB.planeY(i*1.1,0.026,-33.6,0.6,3.4,C(0xc9d4d8).multiplyScalar(0.6));
    /* عبور قريب من الكاميرا عشان الأرض متبقاش فاضية */
    GLOWB.planeY(i*1.1,0.026,14.2,0.6,3.4,C(0xc9d4d8).multiplyScalar(0.55));
    GLOWB.planeY(i*1.1,0.026,21.6,0.6,3.4,C(0xc9d4d8).multiplyScalar(0.55));
  }
  roadDetail();
}

/* ---------- asphalt detail: patches, cracks, puddles, debris, manholes ---------- */
function roadDetail(){
  /* 1. patched blocks — slightly lighter / darker asphalt, irregular edges */
  const patchCols=[0x16212a,0x0e161c,0x121b22,0x18222b];
  for(let i=0;i<4;i++){
    const cx=rnd(-3.4,3.4),cz=rnd(-70,58);
    const w=rnd(1.4,3.2),h=rnd(1.0,2.6),n=11;
    const sh=new THREE.Shape();
    for(let k=0;k<=n;k++){
      const a=k/n*Math.PI*2;
      const jr=1+(Math.random()-0.5)*0.28;
      const px=Math.cos(a)*w*0.5*jr,py=Math.sin(a)*h*0.5*jr;
      if(k===0)sh.moveTo(px,py);else sh.lineTo(px,py);
    }
    const g=new THREE.ShapeGeometry(sh);
    const m=new THREE.Mesh(g,new THREE.MeshToonMaterial({color:patchCols[i],gradientMap:RAMP,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.rotation.x=-Math.PI/2;m.position.set(cx,0.006,cz);
    m.name='patch';scene.add(m);
  }

  /* 2. cracks — thin dark lines, transparent overlay tiling with the asphalt */
  const ct=crackTex();ct.repeat.set(6.0,100);
  const cracks=new THREE.Mesh(new THREE.PlaneGeometry(9,240),
    new THREE.MeshBasicMaterial({map:ct,transparent:true,opacity:0.5,depthWrite:false,toneMapped:false,color:0x000000}));
  cracks.rotation.x=-Math.PI/2;cracks.position.set(0,0.005,-30);cracks.name='cracks';
  if(!params.has('nocrack'))scene.add(cracks);

  /* 3. puddles — irregular water with a soft sky/neon reflection */
  const pt=puddleTex();
  const spots=[[-1.9,44.5],[2.4,38.0],[-3.1,26.0],[1.4,14.0],[-2.6,-4.0],[2.9,-24.0]];
  for(const s of spots){
    const w=rnd(2.0,4.2),h=rnd(1.2,2.6);
    const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
      new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:1.0,depthWrite:false,toneMapped:false}));
    p.rotation.x=-Math.PI/2;p.rotation.z=Math.random()*Math.PI;
    p.position.set(s[0],0.016,s[1]);p.name='puddle';
    scene.add(p);
  }

  /* 4. manhole covers */
  const mt=manholeTex();
  for(const m of [[1.15,33.5],[-2.2,8.0],[0.9,-18.0]]){
    const disc=new THREE.Mesh(new THREE.CircleGeometry(0.44,22),
      new THREE.MeshToonMaterial({map:mt,gradientMap:RAMP}));
    disc.rotation.x=-Math.PI/2;disc.position.set(m[0],0.012,m[1]);disc.name='manhole';
    scene.add(disc);
  }

  /* 5. small debris near the kerb: butts, paper, a bag */
  for(let i=0;i<9;i++){
    const side=Math.random()<0.5?-1:1;
    const x=side*rnd(3.9,4.55),z=rnd(-55,60);
    const kind=i%3;
    if(kind===0){
      const b=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.022,0.075,6),
        new THREE.MeshToonMaterial({color:0xd8d2c4,gradientMap:RAMP}));
      b.rotation.z=Math.PI/2;b.rotation.y=Math.random()*Math.PI;
      b.position.set(x,0.014,z);scene.add(b);
    }else if(kind===1){
      const pg=new THREE.Mesh(new THREE.PlaneGeometry(rnd(0.14,0.22),rnd(0.16,0.26)),
        new THREE.MeshToonMaterial({color:0xb9b3a4,gradientMap:RAMP,side:THREE.DoubleSide}));
      pg.rotation.x=-Math.PI/2;pg.rotation.z=Math.random()*Math.PI;
      pg.position.set(x,0.013,z);scene.add(pg);
    }else{
      const bg=new THREE.Mesh(new THREE.SphereGeometry(0.16,7,5),
        new THREE.MeshToonMaterial({color:0x2b3340,gradientMap:RAMP}));
      bg.scale.set(1.1,0.5,0.9);bg.position.set(x,0.06,z);bg.rotation.y=Math.random()*3;
      scene.add(bg);
    }
  }
}


/* ---------- حارة ضيقة ---------- */
function buildAlley(){
  const x0=7.8,x1=18.4,z0=25.2,z1=30.2,cz=(z0+z1)/2,L=x1-x0,W=z1-z0;
  const t=TEX_WALK.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,1.6);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(L,W),
    new THREE.MeshToonMaterial({map:t,color:0x8a95a0,gradientMap:RAMP,side:THREE.DoubleSide}));
  fl.rotation.x=-Math.PI/2;fl.position.set((x0+x1)/2,0.035,cz);scene.add(fl);
  /* قناة صرف في نص الأرض */
  SOLID.box((x0+x1)/2,0.02,cz,L-0.6,0.02,0.34,C(0x2a333c));
  for(let k=0;k<7;k++) SOLID.box(x0+0.9+k*1.5,0.03,cz,0.5,0.02,0.30,C(0x1d252c));

  /* الحيطة الأساسية */
  SOLID.box(x1+0.6,6.5,cz,1.2,13,W+3.0,C(0x232e38));
  SOLID.box((x0+x1)/2,6.5,z0-0.6,L+1.4,13,1.2,C(0x212b34));
  SOLID.box((x0+x1)/2,6.5,z1+0.6,L+1.4,13,1.2,C(0x212b34));
  collide(x0-1.2,x1+1.4,z0-1.3,z0-0.05);
  collide(x0-1.2,x1+1.4,z1+0.05,z1+1.3);
  collide(x1+0.05,x1+1.3,z0-1.3,z1+1.3);

  /* دواير حجر وشرائط على الحيطة الجانبية */
  for(const [wz,into] of [[z0+0.04,1],[z1-0.04,-1]]){
    SOLID.box((x0+x1)/2,0.50,wz,L,1.0,0.14,C(0x33404c));       /* base coat */
    SOLID.box((x0+x1)/2,1.02,wz,L,0.12,0.24,C(0x46545f));      /* كعب */
    SOLID.box((x0+x1)/2,3.10,wz,L,0.14,0.18,C(0x171f26));      /* string course */
    for(let k=0;k<9;k++) SOLID.box(x0+0.55+k*1.30,3.6,wz,0.09,4.4,0.14,C(0x161e25)); /* فواصل */
    for(let k=0;k<9;k++) SOLID.box(x0+0.55+k*1.30,0.50,wz,0.11,1.0,0.18,C(0x28333d));
    /* مواسير على ارتفاع النظر */
    SOLID.box((x0+x1)/2,2.42,wz+into*0.14,L-0.4,0.15,0.15,C(0x4a5762));
    for(let k=0;k<5;k++) SOLID.box(x0+1.2+k*2.2,2.42,wz+into*0.10,0.11,0.26,0.20,C(0x333e48));
    SOLID.box((x0+x1)/2,2.62,wz+into*0.12,L-0.4,0.07,0.07,C(0x2a343d));
    /* ماسورة صرف رأسية عند المدخل */
    SOLID.box(x0+0.55,2.6,wz+into*0.16,0.22,5.2,0.22,C(0x3d4a55));
    for(let k=0;k<5;k++) SOLID.box(x0+0.55,0.6+k*1.05,wz+into*0.14,0.30,0.09,0.26,C(0x2b3641));
  }
  /* كابلات معلقة عبر الحارة */
  for(const yy of [3.9,4.05]) SOLID.box((x0+x1)/2,yy,cz+ (yy>4?0.5:-0.6),L+0.2,0.035,0.035,C(0x151b21));

  /* شبابيك مولّعة على الجانبين */
  for(let k=0;k<3;k++){
    const wx=x0+2.4+k*3.4;
    for(const wz of [z0+0.22,z1-0.22]){
      const into=(wz<cz?1:-1);
      SOLID.box(wx,3.05,wz,1.55,1.35,0.22,C(0x141b21));
      GLOWB.box(wx,3.05,wz+into*0.14,1.25,1.05,0.06,C(0xffc078).multiplyScalar(0.95));
      SOLID.box(wx,3.05,wz+into*0.16,0.09,1.15,0.10,C(0x2a343d));
      SOLID.box(wx,2.30,wz+into*0.20,1.75,0.12,0.30,C(0x39434d));
      SOLID.box(wx,1.85,wz+into*0.22,0.9,0.10,0.34,C(0x2a343d));
      GLOWS.push(BP({x:wx,y:2.9,z:wz+into*0.6,w:2.6,h:2.2,color:0xffb45c,rotY:0}));
      POOLS.push(BP({x:wx,z:wz+into*0.9,r:2.0,color:0xffb45c,dim:0.14}));
    }
  }
  /* أبواب جانبية بنور طالع من تحت الباب */
  for(const dd of [[x0+4.9,z0+0.24,1],[x0+10.0,z1-0.24,-1]]){
    const into=dd[2];
    SOLID.box(dd[0],1.15,dd[1],1.42,2.4,0.16,C(0x39434d));
    SOLID.box(dd[0],1.10,dd[1]+into*0.10,1.15,2.10,0.20,C(0x141c22));
    GLOWB.box(dd[0],1.10,dd[1]+into*0.16,0.95,1.90,0.05,C(0x6a5138).multiplyScalar(0.45));
    GLOWB.box(dd[0],0.14,dd[1]+into*0.18,0.9,0.10,0.06,C(0xffc078).multiplyScalar(0.95));
    SOLID.box(dd[0],0.06,dd[1]+into*0.30,1.5,0.12,0.45,C(0x3b4753));
  }
  /* مكيفات */
  for(const wz of [z0+0.42,z1-0.42]){
    for(const wx of [x0+6.2,x0+10.4]){
      SOLID.box(wx,4.15,wz,0.9,0.6,0.55,C(0x4a5560));
      GLOWB.box(wx,4.15,wz+(wz<cz?0.30:-0.30),0.7,0.4,0.04,C(0x2a343d));
      SOLID.box(wx,3.85,wz,0.12,0.06,0.5,C(0x2a343d));
    }
  }
  /* لمبات على الحيطة */
  for(const [lx,lz,into] of [[x0+2.9,z0+0.30,1],[x0+7.6,z1-0.30,-1],[x0+12.4,z0+0.30,1]]){
    SOLID.box(lx,3.62,lz+into*0.16,0.34,0.07,0.30,C(0x1a222a));
    SOLID.box(lx,3.48,lz+into*0.10,0.26,0.20,0.24,C(0x232d37));
    GLOWB.sphere(lx,3.35,lz+into*0.10,0.09,C(0xffe6c0),6);
    GLOWS.push(BP({x:lx,y:3.2,z:lz+into*0.55,w:2.4,h:2.4,color:0xffd9a0,rotY:0}));
    POOLS.push(BP({x:lx,z:lz+into*0.9,r:1.9,color:0xffd9a0,dim:0.22}));
  }

  /* باب في الآخر: إطار حجري + باب غامق بنور طالع من تحت الباب */
  SOLID.box(x1-0.18,1.35,cz,0.30,2.70,1.90,C(0x3b4753));
  SOLID.box(x1-0.40,1.22,cz,0.10,2.14,1.28,C(0x1d262e));
  SOLID.box(x1-0.44,2.34,cz,0.06,0.14,1.30,C(0x161e25));
  GLOWB.box(x1-0.47,0.115,cz,0.05,0.10,1.10,C(0xffd0a0).multiplyScalar(1.0));
  GLOWB.box(x1-0.46,2.13,cz,0.05,0.05,1.12,C(0xffb45c).multiplyScalar(0.85));
  GLOWB.box(x1-0.46,1.15,cz-0.66,0.05,1.90,0.05,C(0xffb45c).multiplyScalar(0.7));
  SOLID.box(x1-0.45,1.35,cz+0.30,0.06,0.10,0.06,C(0x8a7a5a));
  SOLID.box(x1-0.62,0.10,cz,0.85,0.20,2.0,C(0x4a5560));
  SOLID.box(x1-0.30,2.62,cz,0.14,0.10,0.9,C(0x2a343d));
  GLOWB.box(x1-0.33,2.60,cz,0.06,0.07,0.72,C(0xffe0b0).multiplyScalar(0.9));
  GLOWS.push(BP({x:x1-1.2,y:1.4,z:cz,w:2.8,h:2.6,color:0xffb45c,rotY:0}));
  POOLS.push(BP({x:x1-1.9,z:cz,r:3.0,color:0xffb45c,dim:0.24}));
  /* لوحة على الحيطة جنب الباب */
  SOLID.box(x1-0.24,2.9,cz-1.05,0.10,0.55,0.75,C(0x1b242c));
  GLOWB.box(x1-0.30,2.9,cz-1.05,0.04,0.42,0.60,C(0x8fd0c8).multiplyScalar(0.5));

  /* زبالة وصناديق */
  SOLID.box(x0+2.0,0.62,z1-0.95,1.3,1.24,1.5,C(0x2d3a34));
  SOLID.box(x0+2.0,1.3,z1-0.95,1.4,0.12,1.6,C(0x22302a));
  for(let k=0;k<3;k++) SOLID.box(x0+4.6,0.28+k*0.05,z0+0.9+k*0.06,0.75,0.55,0.7,C(0x4a3a28));
  SOLID.cyl(x0+6.4,0.45,z0+1.0,0.28,0.9,C(0x39434d),8);
  SOLID.box(x0+8.4,0.30,z1-0.75,0.9,0.60,0.6,C(0x3a4650));
  collide(x0+1.3,x0+2.7,z1-1.7,z1-0.2);

  /* كراتين وبراميل قريبة من مدخل الحارة */
  SOLID.box(x0+1.1,0.34,z0+0.75,0.85,0.68,0.75,C(0x4a3a28));
  SOLID.box(x0+1.15,0.72,z0+0.75,0.90,0.10,0.80,C(0x3d2f20));
  SOLID.box(x0+2.0,0.30,z0+0.65,0.70,0.60,0.70,C(0x53422c));
  SOLID.cyl(x0+3.0,0.44,z1-0.70,0.30,0.88,C(0x2f4a44),10);
  SOLID.box(x0+3.0,0.90,z1-0.70,0.62,0.06,0.62,C(0x243b36));
  SOLID.box(x0+13.2,0.36,z0+0.80,1.0,0.72,0.85,C(0x3a4650));
  collide(x0+0.6,x0+3.6,z0+0.25,z0+1.25);
  collide(x0+2.4,x0+3.4,z1-1.1,z1-0.3);
  collide(x0+12.6,x0+13.8,z0+0.35,z0+1.25);

  /* تفاصيل وشّ الحارة عند المدخل (عشان الوش المسطح) */
  for(const [mz,into] of [[z0,1],[z1,-1]]){
    for(let k=0;k<2;k++) SOLID.box(6.5+k*0.85,2.2,mz+into*0.06,0.72,3.4,0.12,C(0x2c3945));
    SOLID.box(6.15,2.6,mz+into*0.10,0.20,5.0,0.20,C(0x3d4a55));
    SOLID.box(7.35,1.35,mz+into*0.09,0.55,0.75,0.16,C(0x1f2932));
    GLOWB.box(7.35,1.35,mz+into*0.17,0.40,0.55,0.04,C(0x9fd8cf).multiplyScalar(0.35));
    SOLID.box(6.95,3.30,mz+into*0.12,0.30,0.10,0.30,C(0x1a222a));
    GLOWB.sphere(6.95,3.18,mz+into*0.12,0.09,C(0xffe6c0),6);
    POOLS.push(BP({x:6.95,z:mz+into*0.8,r:1.8,color:0xffd9a0,dim:0.18}));
  }
  POOLS.push(BP({x:8.6,z:cz,r:2.6,color:0xffd9a0,dim:0.20}));

  /* بركة ميه */
  const pt=puddleTex();
  const pd=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.4),
    new THREE.MeshBasicMaterial({map:pt,transparent:true,depthWrite:false,toneMapped:false}));
  pd.rotation.x=-Math.PI/2;pd.position.set(x0+5.6,0.045,cz+0.6);scene.add(pd);
}

/* ---------- props ---------- */
function lanternStrings(c1,c2){
  const lc1=c1||0xffb45c, lc2=c2||0xffd9a0;
  for(let z=62;z>-114;z-=21){
    if(z<-14&&z>-46) continue;
    if(z<-84&&z>-110) continue;
    const y0=5.6, sag=0.8, n=9;
    const pt=[];
    for(let k=0;k<=n;k++){
      const t=k/n;
      pt.push([lerp(-6.7,6.7,t), y0-Math.sin(t*Math.PI)*sag]);
    }
    /* السلك */
    for(let k=0;k<n;k++){
      const a=pt[k],b=pt[k+1];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      SOLID.box((a[0]+b[0])/2,(a[1]+b[1])/2,z,0.03,0.03,len*1.02,C(0x161c22));
    }
    /* اللمبات */
    for(let k=1;k<n;k++){
      const p=pt[k];
      const c=k%2?lc1:lc2;
      SOLID.box(p[0],p[1]-0.10,z,0.02,0.20,0.02,C(0x161c22));
      GLOWB.sphere(p[0],p[1]-0.24,z,0.10,C(c),6);
    }
  }
}

function addLamp(x,z,side){
  SOLID.cyl(x,2.6,z,0.085,5.2,C(0x2b3238),8);
  SOLID.box(x-side*0.8,5.1,z,1.6,0.1,0.1,C(0x2b3238));
  const lx=x-side*1.5;
  const lc=THEME_LAMP||0xffb455;
  GLOWB.box(lx,4.98,z,0.66,0.1,0.26,C(THEME_LAMP?lc:0xffe0b0));
  GLOWS.push(BP({x:lx,y:4.9,z:z,w:5.6,h:4.2,color:lc,rotY:0}));
  POOLS.push(BP({x:lx,z:z,r:6.0,color:lc,dim:0.32}));
  collide(x-0.18,x+0.18,z-0.18,z+0.18);
}

function addUtilityPole(x,z){
  SOLID.cyl(x,4.4,z,0.13,8.8,C(0x232a30),8);
  SOLID.box(x,7.6,z,2.0,0.1,0.1,C(0x232a30));
  SOLID.box(x,6.7,z,1.4,0.1,0.1,C(0x232a30));
  SOLID.cyl(x,8.95,z,0.3,0.5,C(0x2e373f),7);
  SOLID.box(x,5.9,z,0.3,0.5,0.3,C(0x39424a));
  collide(x-0.2,x+0.2,z-0.2,z+0.2);
}

function addCar(x,z,rot,color){
  const b=new Builder(true);
  b.box(0,0.58,0,1.85,0.66,4.1,C(color));
  b.box(0,1.06,0.15,1.62,0.44,2.2,C(color).multiplyScalar(0.9));
  b.box(0,1.08,0.2,1.5,0.3,1.9,C(0x0b1016));
  b.box(0,0.3,0,1.9,0.26,4.2,C(0x0a0e12));
  b.box(0,0.72,0,1.88,0.06,4.15,C(0x39424a));
  const g=new THREE.Group();
  g.add(b.mesh(MAT_SOLID));
  const wb=new Builder(true);
  for(const wx of [-0.86,0.86]) for(const wz of [-1.35,1.35]) wb.cyl(wx,0.34,wz,0.34,0.22,C(0x0a0d10),8);
  g.add(wb.mesh(MAT_SOLID));
  const gl=new Builder(true);
  gl.box(-0.55,0.66,2.06,0.32,0.14,0.06,C(0xff5a4a));
  gl.box(0.55,0.66,2.06,0.32,0.14,0.06,C(0xff5a4a));
  gl.box(-0.6,0.64,-2.06,0.28,0.12,0.06,C(0xffd9a0));
  gl.box(0.6,0.64,-2.06,0.28,0.12,0.06,C(0xffd9a0));
  g.add(gl.mesh(MAT_GLOW));
  g.position.set(x,0,z);g.rotation.y=rot;
  scene.add(g);
  collide(x-1.05,x+1.05,z-2.2,z+2.2);
}

function addVending(x,z,side){
  SOLID.box(x,1.05,z,0.75,2.1,1.15,C(0x1a222a));
  GLOWB.planeX(x-side*0.39,1.3,z,1.0,1.5,C(0x64d2ff).multiplyScalar(0.55),-side);
  GLOWB.box(x-side*0.4,0.35,z,0.05,0.2,0.8,C(0x39e2ff).multiplyScalar(0.5));
  GLOWS.push(BP({x:x-side*0.7,y:1.3,z:z,w:3.2,h:2.8,color:0x39e2ff,rotY:0}));
  POOLS.push(BP({x:x-side*1.0,z:z,r:2.4,color:0x39e2ff,dim:0.24}));
  collide(x-0.45,x+0.45,z-0.65,z+0.65);
}

function addStall(x,z){
  SOLID.box(x,1.05,z,1.5,0.14,3.2,C(0x2a2118));
  SOLID.box(x,0.52,z,1.3,1.06,3.0,C(0x3a2c1e));
  SOLID.cyl(x-0.5,0.34,z-1.0,0.16,0.6,C(0x2a2118),7);
  SOLID.cyl(x+0.5,0.34,z+1.0,0.16,0.6,C(0x2a2118),7);
  SOLID.box(x,2.8,z,2.2,0.14,3.6,C(0x7a2230));
  SOLID.cyl(x+0.85,1.45,z-1.5,0.07,2.7,C(0x3a2c1e),7);
  SOLID.cyl(x+0.85,1.45,z+1.5,0.07,2.7,C(0x3a2c1e),7);
  for(let i=-1;i<=1;i++) SOLID.box(x-1.0,2.3,z+i*0.95,0.06,0.9,0.82,C(0x8c2b3a));
  GLOWB.box(x-0.1,1.6,z,0.5,0.9,2.6,C(0xffb45c).multiplyScalar(0.5));
  GLOWS.push(BP({x:x,y:2.0,z:z,w:6.0,h:4.8,color:0xffa84a,rotY:0}));
  POOLS.push(BP({x:x-0.6,z:z,r:4.6,color:0xffa84a,dim:0.36}));
  for(const dz of [-1.5,1.5]){
    GLOWB.sphere(x+0.9,2.35,z+dz,0.16,C(0xff6a5a),7);
    GLOWS.push(BP({x:x+0.9,y:2.35,z:z+dz,w:1.7,h:1.7,color:0xff6a5a,rotY:0}));
  }
  for(const dz of [-0.9,0.9]){
    SOLID.cyl(x-1.1,0.44,z+dz,0.22,0.08,C(0x2f2620),8);
    SOLID.cyl(x-1.1,0.22,z+dz,0.06,0.44,C(0x2f2620),6);
  }
  collide(x-0.9,x+1.1,z-1.8,z+1.8);
}

function addBench(x,z){
  const b=new Builder(true);
  b.box(0,0.45,0,0.6,0.09,2.0,C(0x4a3a2a));
  b.box(0,0.78,-0.24,0.09,0.62,2.0,C(0x4a3a2a));
  b.box(-0.2,0.22,0,0.1,0.45,0.1,C(0x2a2f33));
  b.box(0.2,0.22,0,0.1,0.45,0.1,C(0x2a2f33));
  const m=b.mesh(MAT_SOLID);m.position.set(x,0,z);scene.add(m);
  collide(x-0.4,x+0.4,z-1.0,z+1.0);
}

function addPlanter(x,z){
  SOLID.box(x,0.3,z,0.9,0.6,0.9,C(0x2b333a));
  SOLID.sphere(x,0.88,z,0.5,C(0x1f3a2c),7);
  SOLID.sphere(x+0.18,1.05,z-0.1,0.32,C(0x26483a),6);
  collide(x-0.5,x+0.5,z-0.5,z+0.5);
}

function addBin(x,z){
  SOLID.cyl(x,0.5,z,0.24,0.95,C(0x2b333a),8);
  SOLID.cyl(x,0.98,z,0.26,0.08,C(0x39424a),8);
}

/* ---------- كراكيب على الرصيف ---------- */
function addClutter(x,z){
  const t=Math.random();
  if(t<0.42){
    const n=rndi(1,3);
    const base=pick([0x4a3a26,0x3a4a52,0x5a4630]);
    const lid=base.clone?base.clone().multiplyScalar(0.72):base;
    let cy=0;
    for(let i=0;i<n;i++){
      const bw=0.52-i*0.02, bh=0.44, bd=0.52-i*0.02;
      cy+=bh/2;
      SOLID.box(x,cy,z,bw,bh,bd,base);
      /* حرف غامق حوالين الصندوق */
      SOLID.box(x,cy+bh/2,z,bw+0.03,0.04,bd+0.03,lid);
      SOLID.box(x,cy-bh/2,z,bw+0.03,0.04,bd+0.03,lid);
      cy+=bh/2;
      if(i===n-1) SOLID.box(x,cy+0.03,z,bw+0.06,0.06,bd+0.06,lid);
    }
  }else if(t<0.72){
    /* كرسي مقلوب */
    SOLID.box(x,0.62,z,0.50,0.09,0.50,C(0x2f3a44));
    SOLID.box(x,0.96,z-0.21,0.50,0.52,0.07,C(0x2f3a44));
    for(const dx of [-0.19,0.19]) for(const dz of [-0.19,0.19]) SOLID.box(x+dx,0.31,z+dz,0.06,0.62,0.06,C(0x1f272e));
  }else{
    /* برميل */
    SOLID.cyl(x,0.46,z,0.30,0.92,C(pick([0x2f4a3a,0x4a3a2a,0x333b44])),9);
    SOLID.cyl(x,0.93,z,0.32,0.07,C(0x222a30),9);
    SOLID.cyl(x,0.30,z,0.315,0.06,C(0x1d2429),9);
  }
}

function addBollard(x,z){
  SOLID.cyl(x,0.42,z,0.07,0.85,C(0x3a424a),7);
  GLOWB.box(x,0.78,z,0.11,0.06,0.11,C(0xffb455).multiplyScalar(0.7));
}


/* ---------- آخر الشارع: لمبات وكراكيب وكشاف على البوابة ---------- */

/* ---------- assemble ---------- */
function buildCity(){
  buildGround();

  for(const side of [-1,1]){
    let z=80;
    while(z>-130){
      const w=rnd(11,19);
      const zFar=z-w;
      if(zFar<58&&z>34){ z=34; continue; }
      if(zFar<-18&&z>-42){ z=-42; continue; }
      if(zFar<-88&&z>-106){ z=-106; continue; }
      if(side>0&&zFar<-50&&z>-74){ z=-74; continue; }
      if(side>0&&zFar<25.0&&z>30.4){ z=30.4; continue; }
      const d=rnd(12,17);
      const h=Math.random()<0.18?rnd(19,27):rnd(8,17);
      addBuilding(side,z-w/2,w,d,h,pick(FACADES));
      z-=(w+rnd(0.7,3.2));
    }
  }

  /* ركنين جنب الحارة عشان تفضل محصورة ومحسوسة إنها حارة */
  if(!params.has('noalley')){
    addBuilding(1,35.2,8.4,13,12,pick(FACADES));
    addBuilding(1,20.2,8.6,13,11,pick(FACADES));
  }
  /* ركنين جنب الحارة الغربية */
  if(!params.has('nowlane')){
    addBuilding(-1,-70.4,8.4,13,12,pick(FACADES));
    addBuilding(-1,-55.6,8.6,13,11,pick(FACADES));
  }

  if(!params.has("noplaza"))buildPlaza();
  streetLife();
  crossDetail();
  if(!params.has('noalley'))buildAlley();
  if(!params.has('nowlane'))buildWestLane();

  /* حاجات على حرف الرصيف قريب من الكاميرا */
  addPlanter(-5.0,16.5); addBin(5.0,14.0); addBench(-5.0,9.0);
  addBollard(5.0,4.5); addBollard(5.0,8.5); addClutter(-5.0,2.0);
  addPlanter(5.0,-2.5); addBin(-5.0,-6.0); addBench(5.0,-11.0);
  addPlanter(-5.0,22.0); addBollard(-5.0,27.0); addBin(5.0,26.0);

  /* deeper blocks for skyline depth */
  for(const side of [-1,1]){
    for(let z=74;z>-140;z-=rnd(15,24)){
      const d=rnd(12,20),w=rnd(12,22),h=rnd(10,32);
      /* الخلفية الغامقة متقفلش التقاطع ولا الشارع المتقاطع */
      if(z+w/2>32&&z-w/2<60) continue;
      if(z+w/2>-44&&z-w/2<-16) continue;
      if(z+w/2>-108&&z-w/2<-86) continue;
      const bx=side*(7.8+rnd(17,30));
      SOLID.box(bx,h/2,z,d,h,w,C(0x131b23));
      /* شبابيك مولّعة على الصف التاني عشان العمق */
      const nw=2+Math.floor(Math.random()*4);
      for(let i=0;i<nw;i++){
        const wy=rnd(4,Math.max(6,h-3)), wz=z+rnd(-w*0.4,w*0.4);
        GLOWB.planeX(bx-side*(d/2+0.05),wy,wz,0.7,0.9,C(Math.random()<0.7?0xffb45c:0x9fd8ff).multiplyScalar(0.35+Math.random()*0.35),-side);
      }
    }
  }

  /* lamps */
  for(let z=70;z>-118;z-=17){
    addLamp(-5.05,z,-1);
    addLamp(5.05,z-8.5,1);
  }
  /* يافطات أسماء الشوارع قبل كل تقاطع */
  for(const sn of [[-22,'شارع السوق',0xffd34d],[-89,'شارع الأكل',0xff6a4a],[54,'شارع الحارة',0x9fd8ff]]){
    addBladeSign(sn[1],7.8-1.25,6.4,sn[0]+2.2,sn[2],1,1.5);
    addBladeSign(sn[1],-(7.8-1.25),6.4,sn[0]+2.2,sn[2],-1,1.5);
  }
  lanternStrings();
  /* poles + wires */
  const tops=[];
  for(let z=74;z>-118;z-=24){
    addUtilityPole(7.5,z);tops.push([7.5,8.4,z]);
    addUtilityPole(-7.5,z-12);tops.push([-7.5,8.4,z-12]);
  }
  const wp=[];
  for(const sd of [-1,1]){
    const side=tops.filter(function(t){return Math.sign(t[0])===sd;}).sort(function(a,b){return a[2]-b[2];});
    for(let i=0;i<side.length-1;i++){
      const a=side[i],b=side[i+1];
      if(Math.abs(a[2]-b[2])>40) continue;
      for(let s2=0;s2<3;s2++){
        const off=(s2-1)*0.09, seg=8;
        for(let k=0;k<seg;k++){
          const t0=k/seg,t1=(k+1)/seg;
          const sag=(t)=>Math.sin(t*Math.PI)*0.55;
          wp.push(lerp(a[0],b[0],t0)+off,lerp(a[1],b[1],t0)-sag(t0),lerp(a[2],b[2],t0));
          wp.push(lerp(a[0],b[0],t1)+off,lerp(a[1],b[1],t1)-sag(t1),lerp(a[2],b[2],t1));
        }
      }
    }
  }
  const wg=new THREE.BufferGeometry();
  wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));
  const wires=new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:0x121a22,transparent:true,opacity:0.35}));
  wires.name='wires';scene.add(wires);

  /* string lights */
  const lp=[],lc=[];
  for(let z=62;z>-110;z-=23){
    for(let i=0;i<=18;i++){
      const t=i/18;
      lp.push(lerp(-7.2,7.2,t),5.9-Math.sin(t*Math.PI)*0.95,z);
      lc.push(1,0.74+Math.random()*0.2,0.45);
    }
  }
  const lpg=new THREE.BufferGeometry();
  lpg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
  lpg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));
  scene.add(new THREE.Points(lpg,new THREE.PointsMaterial({size:0.18,vertexColors:true,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})));

  /* حبال غسيل بين العمارات */
  for(let i=0;i<10;i++){
    const lz=62-i*15+rnd(-4,4);
    const ly=rnd(7.4,11.5);
    const seg=14, lp2=[];
    for(let k=0;k<=seg;k++){
      const t=k/seg;
      lp2.push(lerp(-7.5,7.5,t),ly-Math.sin(t*Math.PI)*0.6,lz+Math.sin(t*Math.PI)*0.5);
    }
    const lg=new THREE.BufferGeometry();
    lg.setAttribute('position',new THREE.Float32BufferAttribute(lp2,3));
    const lmat=new THREE.LineBasicMaterial({color:0x10161c,transparent:true,opacity:0.9});
    const lm=new THREE.Line(lg,lmat);
    scene.add(lm);
    const LB=new Builder(true);
    const lpts=[];
    for(let k=1;k<seg;k++){
      if(Math.random()<0.5) continue;
      const t=k/seg;
      const cxx=lerp(-7.5,7.5,t), cyy=ly-Math.sin(t*Math.PI)*0.6, czz=lz+Math.sin(t*Math.PI)*0.5;
      const cl=pick([0xd8d2c4,0x7fa8c9,0xc94f6d,0xd8cf9a,0x8a6fc9,0xe6e2d6]);
      LB.box(cxx,cyy-0.42,czz,rnd(0.42,0.78),rnd(0.62,1.0),0.045,C(cl));
      lpts.push({x:cxx,y:cyy-0.42,z:czz});
    }
    const LB_MAT=MAT_SOLID.clone();
    LB_MAT.transparent=true;LB_MAT.opacity=0.9;
    const lbm=LB.mesh(LB_MAT);
    scene.add(lbm);
    registerFade(lm,lmat,lpts.length?lpts:[{x:0,y:ly,z:lz}]);
    registerFade(lbm,LB_MAT,lpts.length?lpts:[{x:0,y:ly,z:lz}]);
  }

  /* كراكيب على الرصيف */
  for(let z=66;z>-108;z-=9){
    if(Math.random()<0.62) addClutter(-5.5+rnd(-0.3,0.3),z+rnd(-2,2));
    if(Math.random()<0.62) addClutter(5.5+rnd(-0.3,0.3),z-4+rnd(-2,2));
  }

  /* props */
  addStall(6.4,38);
  addVending(6.9,-6,1);addVending(-6.9,16,-1);addVending(6.9,-52,1);
  addBench(5.7,10);addBench(-5.7,-14);addBench(5.7,-62);
  addPlanter(5.5,26);addPlanter(5.5,22);addPlanter(-5.5,-2);addPlanter(-5.5,-46);
  addCar(-3.4,20,0,0x1c2b3a);addCar(3.4,-18,Math.PI,0x33202a);addCar(-3.4,-58,0,0x23302a);
  for(let z=64;z>-110;z-=13){ addBin(4.9,z+4); addBollard(-4.9,z); }

  /* traffic light */
  SOLID.cyl(-5.1,2.7,-26.6,0.1,5.4,C(0x2a3138),8);
  SOLID.box(-5.1,5.1,-26.6,0.38,1.15,0.32,C(0x1c2329));
  GLOWB.box(-5.1,5.42,-26.42,0.18,0.18,0.06,C(0xff3a3a));
  GLOWS.push({x:-5.1,y:5.42,z:-26.42,w:2.6,h:2.6,color:0xff3a3a,rotY:0});

  /* hero signs around the spawn */
  addSign('سوق الليل',7.3,4.6,26,PAL.magenta,true,1.15);
  addSign('قهوة الليل',-7.3,4.3,29,PAL.amber,false,1.25);
  addBladeSign('نور',6.6,6.2,20,PAL.cyan,1,1.5);
  addBladeSign('حكاية',-6.6,5.6,16,PAL.violet,-1,1.3);
  addBladeSign('سينما',6.6,7.4,8,PAL.green,1,1.2);
  addBladeSign('فندق',-6.6,8.2,2,PAL.magenta,-1,1.2);

  /* landmark tower at the far end */
  SOLID.box(0,26,-136,26,52,18,C(0x101922));
  for(let i=0;i<9;i++){
    GLOWB.planeZ(0,8+i*4.4,-126.9,22,0.35,C(0x2f6f8a).multiplyScalar(0.5),1);
  }
  GLOWB.box(0,52.4,-136,26.4,0.5,18.4,C(0x39e2ff).multiplyScalar(0.35));
  addSign('سُهيل',0,30,-126.5,PAL.magenta,false,3.4);
  addSign('مدينة ما بتنام',0,23.5,-126.5,PAL.cyan,false,1.5);

  /* distant skyline */
  for(let i=0;i<56;i++){
    const a=rnd(0,Math.PI*2),r=rnd(130,240);
    FAR.box(Math.sin(a)*r,rnd(16,64)/2,Math.cos(a)*r-20,rnd(8,20),rnd(16,64),rnd(8,20),C(pick([0x0b1219,0x0d1620,0x091018])));
  }
  const dp=[],dc=[];
  for(let i=0;i<800;i++){
    const a=rnd(0,Math.PI*2),r=rnd(115,225);
    dp.push(Math.sin(a)*r,rnd(3,56),Math.cos(a)*r-20);
    const c=Math.random()<0.7?[1,0.82,0.55]:[0.6,0.85,1];
    dc.push(c[0],c[1],c[2]);
  }
  const dg=new THREE.BufferGeometry();
  dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));
  dg.setAttribute('color',new THREE.Float32BufferAttribute(dc,3));
  scene.add(new THREE.Points(dg,new THREE.PointsMaterial({size:0.75,vertexColors:true,transparent:true,opacity:0.8,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false})));

}

/* flush SOLID+GLOWB for one block, then start fresh builders for the next block */
function flushNow(tag){
  if(SOLID.p.length){
    const m=SOLID.mesh(MAT_SOLID);m.name='solid-'+tag;m.frustumCulled=true;scene.add(m);
    SOLID.reset();
  }
  if(GLOWB.p.length){
    const g=GLOWB.mesh(MAT_GLOW);g.name='glowb-'+tag;g.frustumCulled=true;scene.add(g);
    GLOWB.reset();
  }
}

/* flush every merged builder after all streets are built */
function flushCity(){
  /* خط الرصيف: ميش لوحده عشان يتلاشى لما الكاميرا تقرب */
  KERB_MAT=MAT_SOLID.clone();
  KERB_MAT.transparent=true;
  KERB_MAT.opacity=1;
  const km=KERB.mesh(KERB_MAT);km.name='kerb';km.renderOrder=1;scene.add(km);

  AWN_MAT=MAT_SOLID.clone();
  AWN_MAT.transparent=true;AWN_MAT.opacity=1;AWN_MAT.depthWrite=true;
  const am=AWN.mesh(AWN_MAT);am.name='awning';scene.add(am);
  registerFade(am,AWN_MAT,AWN_SPANS.map(function(a){return {x:a.x,y:a.y,z:a.z};}));

  if(SOLID.p.length){const sm=SOLID.mesh(MAT_SOLID);sm.name='solid';scene.add(sm);}
  if(GLOWB.p.length){const gm2=GLOWB.mesh(MAT_GLOW);gm2.name='glowb';scene.add(gm2);}
  const fm=FAR.mesh(MAT_DARK);fm.name='far';scene.add(fm);
}

/* ---------- instanced light fx ---------- */
/* ---------- a second street, crossing the main one ---------- */
function buildCrossStreet(zc){
  const A=Math.PI/2;
  BT={c:Math.cos(A),s:Math.sin(A),ox:0,oz:zc,a:A};
  SIGN_TARGET=new THREE.Group();

  const texX=TEX_ASPHALT.clone();texX.needsUpdate=true;texX.wrapS=texX.wrapT=THREE.RepeatWrapping;
  texX.repeat.set(120,4.5);
  const roadMat=new THREE.MeshToonMaterial({map:texX,color:0x8298a8,gradientMap:RAMP,side:THREE.DoubleSide});
  const road=new THREE.Mesh(new THREE.PlaneGeometry(240,9),roadMat);
  road.rotation.x=-Math.PI/2;road.position.set(0,0.002,zc);road.name='roadX';
  scene.add(road);

  const texWX=TEX_WALK.clone();texWX.needsUpdate=true;texWX.wrapS=texWX.wrapT=THREE.RepeatWrapping;
  texWX.repeat.set(58,3);
  const walkMat=new THREE.MeshToonMaterial({map:texWX,color:0xb8c2cc,gradientMap:RAMP,side:THREE.DoubleSide});
  /* الرصيف بيتقطع عند الشارع الرئيسي، مش بيعدي عليه */
  for(const sd of [-1,1]){
    for(const seg of [-64,64]){
      SOLID.box(sd*6.4,0.12,seg,3.2,0.24,112,C(0x2c343c));
      const wtop=new THREE.Mesh(new THREE.PlaneGeometry(112,3.2),walkMat);
      wtop.rotation.x=-Math.PI/2;wtop.position.set(seg,0.243,zc-sd*6.4);
      scene.add(wtop);
      KERB.box(sd*4.80,0.13,seg,0.20,0.26,112,C(0x333c45));
      KERB.box(sd*4.68,0.012,seg,0.12,0.02,112,C(0x39434b));
    }
  }

  for(const side of [-1,1]){
    let z=116;
    while(z>-118){
      const w=rnd(11,19);
      if(z-w<9&&z>-9){ z=-9; continue; }
      let d=rnd(12,17);
      /* مبنى الشارع المتقاطع ميحطش فوق الحارة القديمة: نقصّر عمقه لحد حيطة الحارة الشمالية بدل ما نشيله */
      if(!params.has('noalley')&&side>0){
        const wx0=z-w, wx1=z;
        const near=zc-7.8, far=near-d;
        if(wx1>7.0&&wx0<19.2&&far<30.6){
          const d2=near-30.6;
          if(d2<4.5){ z-=(w+rnd(0.7,3.2)); continue; }
          d=d2;
        }
      }
      const h=Math.random()<0.18?rnd(19,27):rnd(8,17);
      addBuilding(side,z-w/2,w,d,h,pick(FACADES));
      z-=(w+rnd(0.7,3.2));
    }
  }

  for(let z=110;z>-116;z-=18){
    if(z>-16&&z<16) continue;
    addLamp(-5.05,z,-1);
    addLamp(5.05,z-8.5,1);
  }
  lanternStrings(THEME_LAMP?THEME_LAMP:0xffb45c,THEME_LIGHTS?THEME_LIGHTS[1]:0xffd9a0);

  /* both ends closed: a wall and a gate, nothing walks into the fog */
  for(const e of [-1,1]){
    SOLID.box(0,4.6,e*120,17,9.2,2.6,C(0x17212a));
    collide(-8.6,8.6,e*120-1.4,e*120+1.4);
    for(let k=-3;k<=3;k++){
      SOLID.box(k*1.9,2.2,e*118.6,0.18,4.4,0.18,C(0x2a3540));
    }
    SOLID.box(0,4.9,e*118.6,13.4,0.22,0.3,C(0x2a3540));
  }

  crossStreetDetail(zc);

  SIGN_TARGET.rotation.y=A;SIGN_TARGET.position.set(0,0,zc);
  scene.add(SIGN_TARGET);
  BT=null;SIGN_TARGET=null;
}

/* عربية واقفة في شارع متقاطع (محور x) */
function addCarX(x,z,color){
  const b=new Builder(true);
  b.box(0,0.58,0,1.85,0.66,4.1,C(color));
  b.box(0,1.06,0.15,1.62,0.44,2.2,C(color).multiplyScalar(0.9));
  b.box(0,1.08,0.2,1.5,0.3,1.9,C(0x0b1016));
  b.box(0,0.3,0,1.9,0.26,4.2,C(0x0a0e12));
  b.box(0,0.72,0,1.88,0.06,4.15,C(0x39424a));
  const g=new THREE.Group();
  g.add(b.mesh(MAT_SOLID));
  const wb=new Builder(true);
  for(const wx of [-0.86,0.86]) for(const wz of [-1.35,1.35]) wb.cyl(wx,0.34,wz,0.34,0.22,C(0x0a0d10),8);
  g.add(wb.mesh(MAT_SOLID));
  const gl=new Builder(true);
  gl.box(-0.55,0.66,2.06,0.32,0.14,0.06,C(0xff5a4a));
  gl.box(0.55,0.66,2.06,0.32,0.14,0.06,C(0xff5a4a));
  gl.box(-0.6,0.64,-2.06,0.28,0.12,0.06,C(0xffd9a0));
  gl.box(0.6,0.64,-2.06,0.28,0.12,0.06,C(0xffd9a0));
  g.add(gl.mesh(MAT_GLOW));
  g.position.set(x,0,z);g.rotation.y=Math.PI/2;
  scene.add(g);
  collide(x-2.2,x+2.2,z-1.05,z+1.05);
}

/* ---------- تفاصيل الشارع المتقاطع (في إحداثيات محلية عبر BT) ---------- */
function crossStreetDetail(zc){
  /* خط منتصف الشارع */
  for(let z=106;z>-114;z-=6.5){
    if(Math.abs(z)<11) continue;
    SOLID.box(0,0.007,z,0.15,0.01,2.8,C(0xcfc9b8).multiplyScalar(0.42));
  }
  /* خطوط عبور عند التقاطع */
  for(const zz of [-10.6,10.6]){
    for(let i=-3;i<=3;i++){
      SOLID.box(i*1.28,0.008,zz,0.62,0.01,3.0,C(0xcfc9b8).multiplyScalar(0.5));
    }
  }
  /* بلاعات */
  for(const m of [[-1.4,-24],[1.9,14],[-2.2,58],[1.2,86]]){
    SOLID.cyl(m[0],0.012,m[1],0.44,0.02,C(0x2a3138),18);
  }
  /* حياة على الرصيف: بضائع وكراكيب ومقاعد */
  let k=0;
  for(let z=100;z>-110;z-=rnd(12,18)){
    if(Math.abs(z)<13) continue;
    const sd=(k++%2===0)?1:-1;
    const t=Math.random();
    if(t<0.30) addStall(sd*6.5,z);
    else if(t<0.50) addClutter(sd*6.9,z);
    else if(t<0.64) addBin(sd*6.7,z);
    else if(t<0.76) addBench(sd*6.9,z);
    else if(t<0.88) addPlanter(sd*6.8,z);
    else addVending(sd*6.6,z,sd);
  }
  /* بلاعات معدنية وبرك وكراكيب على الأسفلت قريب من التقاطع */
  const A2=Math.PI/2;
  if(typeof manholeTex==='function'){
    const mt2=manholeTex();
    for(const m of [[-2.4,17],[1.6,-21],[-1.2,44]]){
      const d=new THREE.Mesh(new THREE.CircleGeometry(0.44,22),
        new THREE.MeshToonMaterial({map:mt2,gradientMap:RAMP}));
      d.rotation.x=-Math.PI/2;d.rotation.z=A2;
      d.position.set(m[1],0.014,zc-m[0]);d.name='manholeX';scene.add(d);
    }
  }
  if(typeof puddleTex==='function'){
    const pt2=puddleTex();
    for(const s2 of [[-1.6,20],[2.2,36],[-2.6,-26]]){
      const w=rnd(2.2,4.0),h=rnd(1.3,2.6);
      const pw=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
        new THREE.MeshBasicMaterial({map:pt2,transparent:true,opacity:1.0,depthWrite:false,toneMapped:false}));
      pw.rotation.x=-Math.PI/2;pw.rotation.z=A2+Math.random()*0.6;
      pw.position.set(s2[1],0.017,zc-s2[0]);pw.name='puddleX';scene.add(pw);
    }
  }
  /* عربيات واقفة على الجنب */
  for(const c of [[3.6,-34],[3.6,-9],[-3.6,26],[3.6,52],[-3.6,80]]){
    addCarX(c[1], zc-c[0], pick([0x3a4a5a,0x5a3a3a,0x2f3a44,0x4a4a3a]));
  }
}

/* ---------- the main street's own dead ends ---------- */
function closeMainEnds(){
  /* ---------- الطرف الجنوبي: البرج هو آخر الشارع، فبنعمله لوبي مضيء ---------- */
  {
    const fz=-126.95;                 /* وش البرج */
    collide(-8.6,8.6,-127.4,-126.6);
    /* جوه اللوبي: حيطة ورا + أرضية وسقف = عمق */
    SOLID.box(0,1.9,fz-1.00,7.6,3.9,0.20,C(0x7a6448));
    SOLID.box(0,0.02,fz-0.50,7.6,0.06,1.00,C(0x3a3028));
    SOLID.box(0,3.32,fz-0.50,7.6,0.14,1.00,C(0x4a3f34));
    /* نور جوه */
    GLOWB.box(0,1.95,fz-0.86,6.6,3.0,0.05,C(0xffe0b4).multiplyScalar(0.62));
    GLOWB.box(0,2.85,fz-0.45,6.2,0.12,0.95,C(0xfff0d0).multiplyScalar(0.55));
    GLOWB.box(-2.4,3.05,fz-0.45,0.7,0.10,0.5,C(0xfff0d0).multiplyScalar(0.6));
    GLOWB.box(2.4,3.05,fz-0.45,0.7,0.10,0.5,C(0xfff0d0).multiplyScalar(0.6));
    /* أثاث سيلويت */
    SOLID.box(0.9,0.62,fz-0.42,2.6,1.24,0.45,C(0x1a130c));
    SOLID.box(0.9,1.28,fz-0.42,2.8,0.10,0.55,C(0x120c07));
    SOLID.box(-2.3,0.45,fz-0.40,0.75,0.90,0.60,C(0x2b2118));
    SOLID.box(-2.3,0.94,fz-0.40,0.80,0.10,0.65,C(0x1a130c));
    SOLID.cyl(-3.0,0.55,fz-0.62,0.28,1.10,C(0x24301f),8);
    SOLID.box(-3.0,1.35,fz-0.62,0.75,0.70,0.70,C(0x2c3a26));
    SOLID.box(3.1,0.62,fz-0.55,1.0,1.24,0.9,C(0x2a2118));
    /* باب جوّه الحيطة اللي ورا بنور */
    SOLID.box(-1.6,1.15,fz-0.92,1.05,2.10,0.12,C(0x1a130c));
    GLOWB.box(-1.6,1.15,fz-0.82,0.85,1.85,0.04,C(0xffc078).multiplyScalar(0.7));
    /* الزجاج: فيلم دافي شفاف (مش بلوك مسطح) */
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(7.5,3.5),
      new THREE.MeshBasicMaterial({color:0xffd9a8,transparent:true,opacity:0.26,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
    glass.position.set(0,1.95,fz+0.10);scene.add(glass);
    /* لمعة مايلة على الزجاج */
    for(const rf of [[-1.6,0.30,0.055],[1.9,-0.22,0.035]]){
      const st=new THREE.Mesh(new THREE.PlaneGeometry(0.28,3.6),
        new THREE.MeshBasicMaterial({color:0xdfefff,transparent:true,opacity:rf[2],blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
      st.position.set(rf[0],1.95,fz+0.22);st.rotation.z=rf[1];scene.add(st);
    }
    /* إطار وقوائم وقدّام */
    SOLID.box(0,4.14,fz+0.06,8.6,0.22,0.12,C(0x1b242c));
    SOLID.box(0,-0.04,fz+0.06,8.6,0.22,0.12,C(0x1b242c));
    SOLID.box(-4.20,2.05,fz+0.06,0.22,4.3,0.12,C(0x1b242c));
    SOLID.box(4.20,2.05,fz+0.06,0.22,4.3,0.12,C(0x1b242c));
    for(let k=-1;k<=1;k++) SOLID.box(k*2.45,1.95,fz+0.16,0.16,3.5,0.16,C(0x222d37));
    SOLID.box(0,0.18,fz+0.16,7.6,0.36,0.22,C(0x2a343d));
    SOLID.box(0,3.72,fz+0.16,7.6,0.22,0.22,C(0x2a343d));
    /* مظلة */
    SOLID.box(0,3.98,fz+1.30,9.6,0.24,2.8,C(0x1b242c));
    GLOWB.box(0,3.84,fz+1.30,9.0,0.06,2.5,C(0xffd9a0).multiplyScalar(0.40));
    for(const cx of [-4.4,4.4]) SOLID.box(cx,2.0,fz+2.5,0.28,4.0,0.28,C(0x2a343d));
    /* لافتة المدخل */
    SOLID.box(0,3.98,fz+2.80,4.8,0.72,0.10,C(0x141c22));
    GLOWB.box(-1.35,3.98,fz+2.87,0.62,0.62,0.04,C(0xd94fd0).multiplyScalar(0.85));
    SOLID.box(-1.35,3.98,fz+2.90,0.30,0.30,0.04,C(0x1b242c));
    for(let k=0;k<3;k++) GLOWB.box(0.05+k*0.95,4.10,fz+2.87,0.72,0.13,0.04,C(0x39e2ff).multiplyScalar(0.75));
    for(let k=0;k<2;k++) GLOWB.box(0.55+k*0.95,3.83,fz+2.87,0.72,0.13,0.04,C(0x39e2ff).multiplyScalar(0.55));
    /* نجفة صغيرة جوه */
    SOLID.box(0,3.10,fz-0.55,0.05,0.45,0.05,C(0x1a130c));
    GLOWB.sphere(0,2.86,fz-0.55,0.16,C(0xfff0d0),6);
    POOLS.push(BP({x:0,z:fz-0.35,r:1.8,color:0xffd9a0,dim:0.30}));
    POOLS.push(BP({x:0,z:fz+2.6,r:6.0,color:0xffd0a0,dim:0.24}));
    addLamp(-5.05,-124.6,-1); addLamp(5.05,-119.6,1);
    addBin(-4.9,-125.6); addPlanter(5.2,-124.2); addClutter(-5.4,-121.5);
  }

  /* ---------- الطرف الشمالي: حيطة وبوابة ---------- */
  {
    const e=1,z=82,fz=z-e*1.34;
    SOLID.box(0,4.6,z,17,9.2,2.6,C(0x3f4d5a));
    collide(-8.6,8.6,z-1.4,z+1.4);
    for(let k=-4;k<=4;k++) SOLID.box(k*1.85,4.6,fz,0.12,9.2,0.10,C(0x33404c));
    for(const yy of [1.9,3.6,5.3]) SOLID.box(0,yy,fz,17,0.14,0.12,C(0x39454f));
    GLOWB.box(0,2.6,fz-e*0.06,15.0,5.2,0.05,C(0xffc98a).multiplyScalar(0.22));
    for(let k=-3;k<=3;k++) SOLID.box(k*1.9,2.2,fz-e*0.10,0.16,4.4,0.16,C(0x4b5866));
    SOLID.box(0,4.9,fz-e*0.10,13.4,0.20,0.28,C(0x54616f));
    SOLID.box(0,0.35,fz-e*0.10,13.4,0.30,0.26,C(0x46525f));
    SOLID.box(0,3.55,fz-e*0.16,4.0,1.05,0.10,C(0x1b242c));
    GLOWB.box(0,3.55,fz-e*0.22,3.7,0.80,0.05,C(0x8fd8cf).multiplyScalar(0.55));
    SOLID.box(3.05,2.45,fz-e*0.14,1.15,1.05,0.16,C(0x141c22));
    GLOWB.box(3.05,2.45,fz-e*0.22,0.95,0.85,0.05,C(0xffc078).multiplyScalar(0.85));
    SOLID.box(-2.65,1.15,fz-e*0.14,1.15,2.20,0.16,C(0x1d262e));
    GLOWB.box(-2.65,0.12,fz-e*0.22,1.05,0.10,0.05,C(0xffc078).multiplyScalar(0.9));
    for(const g of [[-5.4,3.9,1.9,0.75,0x7a4a86],[5.4,4.4,1.5,0.55,0x2f6f7a],[6.0,1.7,1.2,0.9,0x7a5a34]]){
      SOLID.box(g[0],g[1],fz-e*0.12,g[2],g[3],0.06,C(g[4]));
    }
    SOLID.box(-5.2,0.62,fz-e*0.95,1.3,1.24,1.5,C(0x2d3a34));
    SOLID.box(-5.2,1.30,fz-e*0.95,1.4,0.12,1.6,C(0x22302a));
    SOLID.box(5.6,0.32,fz-e*1.1,0.9,0.64,0.7,C(0x4a3a28));
    POOLS.push(BP({x:3.05,z:fz-e*1.2,r:2.4,color:0xffc078,dim:0.20}));
    POOLS.push(BP({x:0,z:fz-e*2.0,r:4.6,color:0x8fd8cf,dim:0.14}));
    addLamp(-5.05,z-e*9.0,-1); addLamp(5.05,z-e*13.0,1);
  }
}

function buildLightFX(){
  const dummy=new THREE.Object3D();
  const gg=new THREE.PlaneGeometry(1,1);
  const gm=new THREE.MeshBasicMaterial({map:TEX_RADIAL,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:0.8});
  const gi=new THREE.InstancedMesh(gg,gm,GLOWS.length);
  GLOWS.forEach((g,i)=>{
    dummy.position.set(g.x,g.y,g.z);
    dummy.rotation.set(0,g.rotY||0,0);
    dummy.scale.set(g.w,g.h,1);
    dummy.updateMatrix();
    gi.setMatrixAt(i,dummy.matrix);
    gi.setColorAt(i,new THREE.Color(g.color));
  });
  gi.name='glow';gi.instanceMatrix.needsUpdate=true;
  if(gi.instanceColor) gi.instanceColor.needsUpdate=true;
  scene.add(gi);

  const pm=new THREE.MeshBasicMaterial({map:TEX_RADIAL,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
  const pi=new THREE.InstancedMesh(gg,pm,POOLS.length);
  POOLS.forEach((p,i)=>{
    dummy.position.set(p.x,0.03,p.z);
    dummy.rotation.set(-Math.PI/2,0,0);
    dummy.scale.set(p.r*2,p.r*2,1);
    dummy.updateMatrix();
    pi.setMatrixAt(i,dummy.matrix);
    pi.setColorAt(i,new THREE.Color(p.color).multiplyScalar(p.dim||0.2));
  });
  pi.name='pools';pi.instanceMatrix.needsUpdate=true;
  if(pi.instanceColor) pi.instanceColor.needsUpdate=true;
  scene.add(pi);

}

let KERB_MAT=null, AWN_MAT=null;
/* خط الرصيف يتلاشى لما الكاميرا تقرب منه أقل من ٢م */
function updateKerb(){
  if(!KERB_MAT) return;
  const dx=Math.min(Math.abs(camera.position.x-4.72),Math.abs(camera.position.x+4.72));
  const dy=Math.max(0,camera.position.y-0.05);
  const d=Math.hypot(dx,dy);
  KERB_MAT.opacity=clamp((d-2.0)/1.5,0,1);
  KERB_MAT.visible=KERB_MAT.opacity>0.02;
  /* كل المجسمات المعلّقة: شفافية ٠.٢٥ جوه ١.٨م من الكاميرا */
  const cp=camera.position;
  for(let i=0;i<FADE_ITEMS.length;i++){
    const it=FADE_ITEMS[i];
    let dmin=1e9;
    for(let k=0;k<it.pts.length;k++){
      const q=it.pts[k];
      const dx=cp.x-q.x,dy=cp.y-q.y,dz=cp.z-q.z;
      const dd=dx*dx+dy*dy+dz*dz;
      if(dd<dmin) dmin=dd;
    }
    const near=Math.sqrt(dmin)<1.8;
    const target=near?0.25:1;
    it.mat.opacity+=(target-it.mat.opacity)*0.16;
    it.mat.visible=it.mat.opacity>0.06;
  }
}

let REFLTEST=false;
function addStreaks(){
  const geo=new THREE.PlaneGeometry(1,1);
  const cols=[PAL.magenta,PAL.cyan,PAL.amber,PAL.violet,PAL.green,0xff6a4a];
  for(let i=0;i<16;i++){
    const x=(i%2?1:-1)*rnd(2.6,6.2);
    const z=60-i*10.5;
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TEX_NEONPOOL,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:0.42,color:cols[i%cols.length]}));
    m.rotation.x=-Math.PI/2;
    m.position.set(x,0.025,z);
    m.scale.set(rnd(0.7,1.5),rnd(3.5,6.5),1);
    m.renderOrder=2;
    scene.add(m);
  }
}
function buildWorld(){
  setTheme(null);buildCity();flushNow('main');
  if(!params.has('nocross')){
    setTheme(THEMES.market);buildCrossStreet(-30);flushNow('crossA');
    setTheme(THEMES.food);buildCrossStreet(-97);flushNow('crossB');
    setTheme(THEMES.quiet);buildCrossStreet(46);flushNow('crossC');
  }
  setTheme(null);closeMainEnds();flushNow('ends');flushCity();buildLightFX();addStreaks();
}

