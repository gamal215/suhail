/* ===== سُهيل — characters ===== */
Builder.prototype.ell=function(cx,cy,cz,rx,ry,rz,col,seg){
  seg=seg||10;
  const g=new THREE.SphereGeometry(1,seg,Math.max(5,seg-2));
  g.scale(rx,ry,rz);g.translate(cx,cy,cz);
  const pos=g.attributes.position,nor=g.attributes.normal;
  for(let i=0;i<pos.count;i++){
    this._v(pos.getX(i),pos.getY(i),pos.getZ(i),nor.getX(i),nor.getY(i),nor.getZ(i),col);
  }
  g.dispose();
};

Builder.prototype.cap=function(cx,cy,cz,rx,ry,rz,col,seg){
  seg=seg||12;
  const g=new THREE.SphereGeometry(1,seg,8,0,Math.PI*2,0,Math.PI*0.60);
  g.scale(rx,ry,rz);g.translate(cx,cy,cz);
  const pos=g.attributes.position,nor=g.attributes.normal;
  for(let i=0;i<pos.count;i++){
    this._v(pos.getX(i),pos.getY(i),pos.getZ(i),nor.getX(i),nor.getY(i),nor.getZ(i),col);
  }
  g.dispose();
};

const CHAR_MAT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:RAMP});
const OUTLINE_MAT=new THREE.MeshBasicMaterial({color:0x05080c,side:THREE.BackSide});

function inflate(geom,k,cy){
  const g=geom.clone();
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    p.setXYZ(i,p.getX(i)*k,cy+(p.getY(i)-cy)*k,p.getZ(i)*k);
  }
  p.needsUpdate=true;
  return g;
}

/* palette sets for anime city folk */
const FOLK=[
  {hair:0x1b2230,skin:0xe6b48f,jacket:0x24324d,pants:0x1b2030,shoe:0x0e1116,accent:0x39e2ff},
  {hair:0x2b1d19,skin:0xdba37a,jacket:0x40263a,pants:0x241d28,shoe:0x120d12,accent:0xff3d8b},
  {hair:0xd6dbe6,skin:0xe8bb95,jacket:0x1c2a2a,pants:0x22262c,shoe:0x0d1013,accent:0x63ffa5},
  {hair:0x1a2230,skin:0xe0ac84,jacket:0x33261c,pants:0x1e2228,shoe:0x0f1114,accent:0xffb455},
  {hair:0x3a2a3a,skin:0xe4b28c,jacket:0x2b3550,pants:0x1a1f2b,shoe:0x0e1116,accent:0xa06bff},
  {hair:0x101318,skin:0xc98a62,jacket:0x3a3a2a,pants:0x232520,shoe:0x0f1113,accent:0xffd34d},
  {hair:0x7a2b3a,skin:0xe2ae88,jacket:0x1d2b3a,pants:0x191d24,shoe:0x0d1014,accent:0xff6a4a},
  {hair:0x22303a,skin:0xe8b894,jacket:0x2a2438,pants:0x1c1f28,shoe:0x0e1115,accent:0x7ad4ff}
];

function makeChar(pal){ return makeCharSprite(pal); }

function animateChar(ch,dt,moving,speed,camYaw){
  ch.phase+=(moving?dt*(speed*2.0):dt*1.0);
  const nfr=(ch.set&&ch.set.frames)||0;
  const step=Math.floor(ch.phase*2.4)%(nfr||2);
  const pose=moving?(nfr?step+1:step+1):0;
  ch.facing=ch.facing===undefined?0:ch.facing;
  let d=spriteDirF(ch.facing,camYaw);
  ch.dir=d;
  if(ch.set.lazy&&ch.set.lazy[d]&&ch.set.key) ensureLazy(ch.set.key,d);
  let tex=ch.set.tex[d][pose]||ch.set.tex[d][0];
  if(!moving&&d===0&&ch.set.talk&&typeof dlgWho!=='undefined'&&dlgWho===ch){
    tex=(ch.set.talk2&&(Math.floor(ch.phase*7)%2))?ch.set.talk2:ch.set.talk;
  }
  if(ch.mat.map!==tex){ch.mat.map=tex;}
  if(ch.rim&&ch.rim.material.map!==tex) ch.rim.material.map=tex;
  ch.plane.rotation.y=camYaw;
  ch.plane.position.y=(ch.h||SPRITE_H)*0.5-0.03+(moving?Math.abs(Math.sin(ch.phase*3.1))*0.035:Math.sin(ch.phase*0.9)*0.012);
  /* mirror the side view */
  let a=ch.facing-camYaw;
  while(a>Math.PI)a-=Math.PI*2;
  while(a<-Math.PI)a+=Math.PI*2;
  const sx=(d===2&&a<0)?-1:1;
  ch.plane.scale.x=sx;
}

/* ---------- the cast ---------- */
const NPCS=[];
const PATHS=[
  {pts:[[6.2,58],[6.2,-18]],speed:1.25},
  {pts:[[6.2,-14],[6.2,46]],speed:1.05},
  {pts:[[-6.2,50],[-6.2,-24]],speed:1.35},
  {pts:[[-6.2,-10],[-6.2,62]],speed:0.95},
  {pts:[[6.2,10],[6.2,64]],speed:1.15},
  {pts:[[-6.2,30],[-6.2,-60]],speed:1.3},
  /* الشوارع المتقاطعة: السوق (z=-30) والأكل (z=-97) */
  {pts:[[13,-23.6],[50,-23.6]],speed:1.2},
  {pts:[[48,-36.4],[14,-36.4]],speed:1.0},
  {pts:[[15,-90.6],[48,-90.6]],speed:1.25},
  {pts:[[46,-103.4],[18,-103.4]],speed:1.1},
  /* شارع الحارة */
  {pts:[[-38,52.0],[40,52.0]],speed:1.1},
  {pts:[[36,40.0],[-34,40.0]],speed:1.25}
];

/* شخصيات واقفة بتتكلم على رصيف الشوارع الجديدة */
const STANDERS=[
  {x:18.0,z:-24.4,f:Math.PI,art:'npcG',dlg:6},
  {x:30.0,z:-35.6,f:0,art:'npcH',dlg:7},
  {x:22.0,z:-91.4,f:Math.PI,art:'npcI',dlg:8},
  {x:34.4,z:-25.0,f:Math.PI,art:'npcJ',dlg:9,s:0.92},
  {x:15.6,z:28.5,f:Math.PI,art:'npcK',dlg:10,s:0.72},
  {x:20.5,z:40.4,f:0,art:'npcL',dlg:11},
  {x:27.4,z:40.4,f:0,art:'npcM',dlg:12},
  {x:-15.9,z:-61.6,f:0,art:'npcN',dlg:13},
  {x:40.0,z:-91.4,f:Math.PI,art:'npcO',dlg:14},   /* مروة — شارع الأكل */
  {x:44.0,z:-24.6,f:Math.PI,art:'npcP',dlg:15,s:0.92}, /* حمادة — السوق */
  {x:-28.0,z:40.4,f:0,art:'npcQ',dlg:16}          /* عم سيد — شارع الحارة */
];

const FOLK_KEYS=['npcA','npcB','npcC','npcD','npcE','npcF'];
let FOLK_SPAWNED=false;
function spawnNPCs(){
  if(FOLK_SPAWNED) return;
  if(typeof FOLK_ART==='undefined') return;
  for(const k of FOLK_KEYS){ if(!FOLK_ART[k]) return; }
  FOLK_SPAWNED=true;
  PATHS.forEach((path,i)=>{
    const set=FOLK_ART[FOLK_KEYS[i%FOLK_KEYS.length]];
    const ch=set?makeCharSprite(null,set):makeChar(FOLK[i%FOLK.length]);
    ch.path=path;ch.t=0;ch.seg=0;ch.dir=1;
    ch.dlg=(typeof DIALOGUE!=='undefined')?DIALOGUE[1+(i%(DIALOGUE.length-1))]:null;
    ch.pos=new THREE.Vector3(path.pts[0][0],0,path.pts[0][1]);
    ch.group.position.copy(ch.pos);
    scene.add(ch.group);
    NPCS.push(ch);
  });
  /* الواقفين */
  for(const st of STANDERS){
    const set=FOLK_ART[st.art];
    if(!set) continue;
    const ch=makeCharSprite(null,set);
    ch.stand=true;ch.facing=st.f;
    ch.dlg=(typeof DIALOGUE!=='undefined')?DIALOGUE[st.dlg]:null;
    ch.group.position.set(st.x,0,st.z);
    if(st.s) ch.group.scale.setScalar(st.s);
    scene.add(ch.group);
    NPCS.push(ch);
  }
}

function updateNPCs(dt){
  for(const n of NPCS){
    if(n===dlgWho){animateChar(n,dt,false,0,CAM.yaw);continue;}
    if(n.stand){
      const ddx=PLAYER.pos.x-n.group.position.x,ddz=PLAYER.pos.z-n.group.position.z;
      if(Math.hypot(ddx,ddz)<5.5){
        const tg=Math.atan2(ddx,ddz);
        let dd=tg-(n.facing||0);
        while(dd>Math.PI)dd-=Math.PI*2;
        while(dd<-Math.PI)dd+=Math.PI*2;
        n.facing=(n.facing||0)+dd*Math.min(1,dt*4);
      }
      animateChar(n,dt,false,0,CAM.yaw);
      continue;
    }
    const p=n.path;
    const a=p.pts[n.seg],b=p.pts[n.seg+1]||p.pts[n.seg];
    const ax=a[0],az=a[1],bx=b[0],bz=b[1];
    const dx=bx-ax,dz=bz-az;
    const len=Math.hypot(dx,dz)||1;
    n.t+=dt*p.speed/len;
    if(n.t>=1){n.t=0;n.seg=(n.seg+1)%(p.pts.length-1);}
    const t=n.t;
    const x=lerp(ax,bx,t),z=lerp(az,bz,t);
    n.group.position.set(x,0,z);
    const target=Math.atan2(dx,dz);
    let d=target-(n.facing||0);
    while(d>Math.PI)d-=Math.PI*2;
    while(d<-Math.PI)d+=Math.PI*2;
    n.facing=(n.facing||0)+d*Math.min(1,dt*6);
    animateChar(n,dt,true,p.speed*1.6,CAM.yaw);
  }
}

/* نور — the character who talks */
let NOOR=null, NOOR_ART=null, HERO_ART=null, FOLK_ART={};
function spawnNoor(){
  const ch=NOOR_ART?makeCharSprite(null,NOOR_ART):makeChar({hair:0x2f7f86,skin:0xe4b48e,jacket:0x1b3a44,pants:0x1a2228,shoe:0x0d1216,accent:0x39e2ff});
  ch.group.position.set(4.0,0,41.0);

  ch.facing=-Math.PI*0.62;
  scene.add(ch.group);
  NOOR=ch;
}

/* ---------- player ---------- */
const PLAYER={pos:new THREE.Vector3(0.0,0,34),vel:new THREE.Vector3(),angle:Math.PI,speed:4.6,ch:null};
function spawnPlayer(){
  const ch=HERO_ART?makeCharSprite(null,HERO_ART):makeChar({hair:0x2b3550,skin:0xe8b48f,jacket:0x3f5680,pants:0x1d2433,shoe:0x0e1116,accent:PAL.accent});
  ch.group.position.copy(PLAYER.pos);
  ch.facing=PLAYER.angle;
  scene.add(ch.group);
  PLAYER.ch=ch;
}


/* ---------- حدود المشي: الشارع الرئيسي + الشوارع المتقاطعة + الحارة الغربية + الزقاق ---------- */
const WALK_AREAS=[
  {x0:-7.2, x1:7.2,  z0:-112,  z1:72},
  {x0:-118, x1:118,  z0:-36.6, z1:-23.4},
  {x0:-118, x1:118,  z0:-103.6,z1:-90.4},
  {x0:-118, x1:118,  z0:39.4,  z1:52.6},
  {x0:-19.2,x1:-6.8, z0:-65.4, z1:-60.6},
  {x0:7.0,  x1:18.0, z0:25.6,  z1:29.8}
];
function inWalk(x,z){
  for(let i=0;i<WALK_AREAS.length;i++){
    const a=WALK_AREAS[i];
    if(x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1) return true;
  }
  return false;
}

function resolveCollisions(pos,r){
  for(const c of COLLIDERS){
    const nx=clamp(pos.x,c.x0,c.x1),nz=clamp(pos.z,c.z0,c.z1);
    const dx=pos.x-nx,dz=pos.z-nz;
    const d2=dx*dx+dz*dz;
    if(d2<r*r){
      if(d2>0.0001){
        const d=Math.sqrt(d2);
        pos.x=nx+dx/d*r;pos.z=nz+dz/d*r;
      }else{
        /* inside: push out on the nearest edge */
        const dl=pos.x-c.x0,dr=c.x1-pos.x,db=pos.z-c.z0,dt2=c.z1-pos.z;
        const m=Math.min(dl,dr,db,dt2);
        if(m===dl)pos.x=c.x0-r;else if(m===dr)pos.x=c.x1+r;
        else if(m===db)pos.z=c.z0-r;else pos.z=c.z1+r;
      }
    }
  }
  if(!inWalk(pos.x,pos.z)){
    let bx=pos.x,bz=pos.z,bd=1e9;
    for(let i=0;i<WALK_AREAS.length;i++){
      const a=WALK_AREAS[i];
      const cx=clamp(pos.x,a.x0,a.x1), cz=clamp(pos.z,a.z0,a.z1);
      const dd=(pos.x-cx)*(pos.x-cx)+(pos.z-cz)*(pos.z-cz);
      if(dd<bd){bd=dd;bx=cx;bz=cz;}
    }
    pos.x=bx;pos.z=bz;
  }
}

/* ---------- camera ---------- */
const CAM={yaw:0,pitch:0.135,dist:5.6,cur:new THREE.Vector3(),look:new THREE.Vector3()};

/* ---------- كاميرا لا تدخل الحيطان ---------- */
let CAM_MESHES=[];
const CAM_RAY=new THREE.Raycaster();
CAM_RAY.layers.set(2);
const CAM_V={d:CAM.dist,lift:0};
const _cv1=new THREE.Vector3(), _cv2=new THREE.Vector3();

function buildCamOccluders(){
  CAM_MESHES=[];
  /* 1) بوكسات الكوليزن كشبكة حجب رخيصة */
  const pos=[],idx=[];
  let off=0;
  for(const c of COLLIDERS){
    const w=Math.max(0.4,c.x1-c.x0), d=Math.max(0.4,c.z1-c.z0);
    const g=new THREE.BoxGeometry(w,9,d);
    g.translate((c.x0+c.x1)*0.5,4.5,(c.z0+c.z1)*0.5);
    const p=g.attributes.position.array, ix=g.index.array;
    for(let i=0;i<p.length;i++)pos.push(p[i]);
    for(let i=0;i<ix.length;i++)idx.push(ix[i]+off);
    off+=p.length/3;
    g.dispose();
  }
  if(pos.length){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({visible:false}));
    m.name='camBoxes';
    m.layers.set(2);
    m.matrixAutoUpdate=false;m.updateMatrix();
    m.frustumCulled=false;
    scene.add(m);
    CAM_MESHES.push(m);
  }
  /* 2) مجسمات المباني والأكشاك نفسها (بلا أسطح ضخمة ولا إضاءة ولا شفاف) */
  scene.traverse(function(o){
    if(!o.isMesh||o.isInstancedMesh||o.name==='camBoxes') return;
    const mm=o.material;
    if(!mm||mm.transparent||mm.blending!==THREE.NormalBlending||mm.opacity<0.99) return;
    const g=o.geometry;
    if(!g||!g.attributes||!g.attributes.position) return;
    if(!g.boundingSphere) g.computeBoundingSphere();
    if(!g.boundingSphere) return;
    if(g.boundingSphere.radius>40) return;
    o.layers.enable(2);
    CAM_MESHES.push(o);
  });
  CAM_V.d=CAM.dist;CAM_V.lift=0;
}

function updateCamera(dt,immediate){
  const tx=PLAYER.pos.x,ty=1.55,tz=PLAYER.pos.z;
  const cy=Math.cos(CAM.pitch),sy=Math.sin(CAM.pitch);
  const dir=new THREE.Vector3(Math.sin(CAM.yaw)*cy,sy,Math.cos(CAM.yaw)*cy).normalize();
  _cv1.set(tx,ty,tz);

  /* 1) مخروط من 5 أشعة من صدر البطل ناحية الكاميرا، على المجسمات القريبة بس */
  const near=[];
  for(let i=0;i<CAM_MESHES.length;i++){
    const o=CAM_MESHES[i];
    if(o.name==='camBoxes'){near.push(o);continue;}
    const bs=o.geometry.boundingSphere;
    _cv2.copy(bs.center).applyMatrix4(o.matrixWorld);
    if(_cv2.distanceTo(_cv1)-bs.radius<CAM.dist+1.2) near.push(o);
  }
  let want=CAM.dist;
  if(typeof CAMDBG!=='undefined'&&CAMDBG){CAMDBG.want=-1;CAMDBG.hit='';}
  if(near.length){
    const side=new THREE.Vector3(Math.cos(CAM.yaw),0,-Math.sin(CAM.yaw));
    const up=new THREE.Vector3(0,1,0);
    const offs=[[0,0],[0.5,0],[-0.5,0],[0,0.4],[0,-0.4]];
    CAM_RAY.near=0;CAM_RAY.far=CAM.dist+0.5;
    /* لو الخط المركزي واضح لآخر المسافة، منقيسش الأشعة الجانبية
       (وإلا الكاميرا بتقرب أوي في الأماكن الضيقة زي الحارة) */
    CAM_RAY.set(_cv1,dir);
    const cHit=CAM_RAY.intersectObjects(near,false);
    const centerClear=!(cHit.length&&cHit[0].distance<CAM.dist);
    if(centerClear) want=CAM.dist;
    for(let oi=0;oi<(centerClear?0:offs.length);oi++){
      const o=offs[oi];
      _cv2.copy(dir).addScaledVector(side,o[0]).addScaledVector(up,o[1]).normalize();
      CAM_RAY.set(_cv1,_cv2);
      const hits=CAM_RAY.intersectObjects(near,false);
      if(hits.length&&hits[0].distance<want){ want=Math.max(0,hits[0].distance-0.3);
        if(typeof CAMDBG!=='undefined'&&CAMDBG){CAMDBG.hit=(hits[0].object.name||hits[0].object.type)+'@'+hits[0].distance.toFixed(1)+' o'+oi;} }
    }
  }

  /* 2) تقريب/تبعيد تدريجي — أسرع في التقريب وأبطأ في التبعيد */
  if(typeof CAMDBG!=='undefined'&&CAMDBG)CAMDBG.want=want;
  if(immediate){CAM_V.d=want;}
  else{
    const k=1-Math.exp(-dt*(want<CAM_V.d?16:5));
    CAM_V.d+=(want-CAM_V.d)*k;
  }

  /* 3) لو المسافة بقت أقل من 1.5م، نرفع الكاميرا فوق بدل ما تدخل في الحيطة */
  let d=Math.max(1.5,CAM_V.d);
  let liftT=0;
  if(CAM_V.d<1.5) liftT=1.1+(1.5-CAM_V.d)*1.6;
  if(immediate) CAM_V.lift=liftT;
  else CAM_V.lift+=(liftT-CAM_V.lift)*(1-Math.exp(-dt*(liftT>CAM_V.lift?10:4)));

  const desired=new THREE.Vector3(
    tx+dir.x*d,
    ty+dir.y*d+0.35+CAM_V.lift,
    tz+dir.z*d
  );
  if(desired.y<0.9)desired.y=0.9;

  if(immediate||CAM.cur.length()===0){CAM.cur.copy(desired);CAM.look.set(tx,ty+0.33,tz);}
  else{
    const k=1-Math.exp(-dt*9);
    CAM.cur.lerp(desired,k);
    CAM.look.lerp(new THREE.Vector3(tx,ty+0.33,tz),1-Math.exp(-dt*12));
  }
  camera.position.copy(CAM.cur);
  camera.lookAt(CAM.look);
}

/* ---------- movement ---------- */
const INPUT={x:0,y:0};
function updatePlayer(dt){
  const f=new THREE.Vector3(-Math.sin(CAM.yaw),0,-Math.cos(CAM.yaw));
  const r=new THREE.Vector3(Math.cos(CAM.yaw),0,-Math.sin(CAM.yaw));
  const mv=new THREE.Vector3().addScaledVector(f,INPUT.y).addScaledVector(r,INPUT.x);
  const mag=Math.min(1,mv.length());
  const moving=mag>0.08;
  if(moving){
    SFX.stepAcc+=dt;
    if(SFX.stepAcc>0.42){SFX.stepAcc=0;sfxStep();}
    mv.normalize();
    const target=Math.atan2(mv.x,mv.z);
    let d=target-PLAYER.angle;
    while(d>Math.PI)d-=Math.PI*2;
    while(d<-Math.PI)d+=Math.PI*2;
    PLAYER.angle+=d*Math.min(1,dt*11);
    PLAYER.pos.addScaledVector(mv,PLAYER.speed*mag*dt);
    resolveCollisions(PLAYER.pos,0.42);
  }
  PLAYER.ch.group.position.copy(PLAYER.pos);
  PLAYER.ch.facing=PLAYER.angle;
  animateChar(PLAYER.ch,dt,moving,PLAYER.speed,CAM.yaw);
  playerGlow.position.set(PLAYER.pos.x,1.9,PLAYER.pos.z);
}

function spawnCast(){spawnNPCs();spawnNoor();spawnPlayer();}


