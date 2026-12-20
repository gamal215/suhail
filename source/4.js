/* ===== سُهيل — رسم شخصيات أنمي 2D (سبرايت) ===== */
const SPR_W=128, SPR_H=256;

function hexc(n){return '#'+('000000'+(n>>>0).toString(16)).slice(-6);}
function shade(n,k){
  const r=Math.min(255,Math.round(((n>>16)&255)*k));
  const g=Math.min(255,Math.round(((n>>8)&255)*k));
  const b=Math.min(255,Math.round((n&255)*k));
  return 'rgb('+r+','+g+','+b+')';
}
const OUT='#0a0e15';

/* fills a path with a cel shadow on the lower-right, then outlines it */
function cel(g,path,fill,dark,dx,dy){
  g.save();g.beginPath();path(g);g.clip();
  g.fillStyle=dark;g.fillRect(0,0,SPR_W,SPR_H);
  g.translate(dx===undefined?-5:dx,dy===undefined?-4:dy);
  g.beginPath();path(g);g.fillStyle=fill;g.fill();
  g.restore();
  g.beginPath();path(g);g.lineWidth=3;g.lineJoin='round';g.strokeStyle=OUT;g.stroke();
}
function flat(g,path,fill){
  g.beginPath();path(g);g.fillStyle=fill;g.fill();
  g.lineWidth=2.2;g.lineJoin='round';g.strokeStyle=OUT;g.stroke();
}

/* one character drawing: dir 0=front 1=back 2=side ; pose 0=idle 1=stepA 2=stepB */
function drawChar(g,pal,dir,pose){
  g.clearRect(0,0,SPR_W,H0());
  const skin=hexc(pal.skin),skinD=shade(pal.skin,0.70);
  const hair=hexc(pal.hair),hairD=shade(pal.hair,0.62),hairL=shade(pal.hair,1.45);
  const jk=hexc(pal.jacket),jkD=shade(pal.jacket,0.66),jkL=shade(pal.jacket,1.3);
  const pt=hexc(pal.pants),ptD=shade(pal.pants,0.62);
  const sho=hexc(pal.shoe);
  const ac=hexc(pal.accent);
  const S=Math.sin((pose-1)*0.9);      /* -1..1 leg swing */
  const bob=pose===0?0:-1.5;

  /* ---------- legs ---------- */
  const hipY=150+bob, footY=252;
  const legPath=(x,sw,dir)=> (gg)=>{
    const kx=x+sw*5, ky=footY-(pose===0?0:2);
    gg.moveTo(x-7,hipY);gg.lineTo(x+7,hipY);
    gg.lineTo(kx+6,ky-12);gg.quadraticCurveTo(kx+5.5,ky,kx,ky);
    gg.lineTo(kx-6.5,ky);gg.quadraticCurveTo(kx-6.5,ky,kx-6,ky-12);
    gg.closePath();
  };
  if(dir===2){
    const l1=legPath(62,S*9,1), l2=legPath(66,-S*9,1);
    cel(g,l2,ptD,shade(pal.pants,0.45));
    cel(g,l1,pt,ptD);
    /* shoes */
    const shoe=(x,y,w,dd)=>(gg)=>{gg.moveTo(x-w/2,y-7);gg.lineTo(x+w/2,y-7);gg.lineTo(x+w/2+dd,y);gg.lineTo(x-w/2+dd,y);gg.closePath();};
    cel(g,shoe(62+S*9,footY,15,4),sho,shade(pal.shoe,0.6));
    cel(g,shoe(66-S*9,footY,15,4),sho,shade(pal.shoe,0.6));
  }else{
    const lA=57, lB=71;
    const la=legPath(lA,0), lb=legPath(lB,0);
    cel(g,lb,ptD,shade(pal.pants,0.45));
    cel(g,la,pt,ptD);
    const shoe=(x,y,w,dd)=>(gg)=>{gg.moveTo(x-w/2,y-7);gg.lineTo(x+w/2,y-7);gg.lineTo(x+w/2+dd,y);gg.lineTo(x-w/2+dd,y);gg.closePath();};
    cel(g,shoe(lB,footY,13,3),sho,shade(pal.shoe,0.6));
    cel(g,shoe(lA,footY,13,3),sho,shade(pal.shoe,0.6));
  }

  /* ---------- torso ---------- */
  const shY=78+bob, waY=150+bob;
  const torsoPath=(gg)=>{
    gg.moveTo(64-23,shY);gg.lineTo(64+23,shY);
    gg.quadraticCurveTo(64+22,waY-20,64+20,waY);
    gg.lineTo(64-20,waY);gg.quadraticCurveTo(64-22,waY-20,64-23,shY);
    gg.closePath();
  };
  /* arms behind torso for front view */
  const armPath=(x,side)=>(gg)=>{
    gg.moveTo(x,shY+1);
    gg.lineTo(x+8*side,shY+5);
    gg.lineTo(x+8*side,waY-14);
    gg.quadraticCurveTo(x+8*side,waY-6,x+5*side,waY-6);
    gg.lineTo(x+1*side,waY-8);
    gg.closePath();
  };
  cel(g,armPath(41,-1),dir===1?jkD:jk,shade(pal.jacket,0.5));
  cel(g,armPath(87,1),jkD,shade(pal.jacket,0.4));
  cel(g,torsoPath,jk,jkD);
  /* jacket details */
  g.save();g.beginPath();torsoPath(g);g.clip();
  g.fillStyle=jkL;g.fillRect(64-4,shY,8,waY-shY);            /* zip line */
  g.fillStyle=shade(pal.jacket,0.5);g.fillRect(64-23,waY-6,46,6); /* hem */
  g.restore();
  if(dir===1){
    g.beginPath();g.moveTo(64-20,shY+12);g.quadraticCurveTo(64,shY+26,64+20,shY+12);
    g.lineWidth=2.4;g.strokeStyle=shade(pal.jacket,0.4);g.stroke();
    g.beginPath();g.moveTo(64,shY+24);g.lineTo(64,waY-4);g.lineWidth=2;g.strokeStyle=shade(pal.jacket,0.4);g.stroke();
  }else{
    g.beginPath();g.moveTo(64,shY+2);g.lineTo(64,waY);g.lineWidth=2;g.strokeStyle=shade(pal.jacket,0.45);g.stroke();
  }

  /* ---------- neck + head ---------- */
  const headY=46+bob;
  const neck=(gg)=>{gg.moveTo(58,headY+16);gg.lineTo(70,headY+16);gg.lineTo(70,shY+2);gg.lineTo(58,shY+2);gg.closePath();};
  cel(g,neck,skinD,shade(pal.skin,0.55));

  const headPath=(gg)=>{
    gg.moveTo(64,headY-26);
    gg.bezierCurveTo(64+23,headY-26,64+23,headY+9,64+17,headY+20);
    gg.bezierCurveTo(64+11,headY+29,64-11,headY+29,64-17,headY+20);
    gg.bezierCurveTo(64-23,headY+9,64-23,headY-26,64,headY-26);
    gg.closePath();
  };
  cel(g,headPath,skin,skinD,dir===2?-6:-5,-4);

  /* ---------- hair ---------- */
  const hairFront=(gg)=>{
    gg.moveTo(64-20,headY+4);
    gg.bezierCurveTo(64-24,headY-22,64-12,headY-28,64,headY-28);
    gg.bezierCurveTo(64+12,headY-28,64+24,headY-22,64+20,headY+4);
    gg.lineTo(64+16,headY-2);
    gg.lineTo(64+11,headY+3);
    gg.lineTo(64+5,headY-3);
    gg.lineTo(64-1,headY+4);
    gg.lineTo(64-8,headY-2);
    gg.lineTo(64-14,headY+3);
    gg.lineTo(64-20,headY-1);
    gg.closePath();
  };
  const hairBack=(gg)=>{
    gg.moveTo(64-21,headY+8);
    gg.bezierCurveTo(64-25,headY-24,64-13,headY-30,64,headY-30);
    gg.bezierCurveTo(64+13,headY-30,64+25,headY-24,64+21,headY+8);
    gg.bezierCurveTo(64+18,headY+22,64+10,headY+24,64+8,headY+18);
    gg.lineTo(64-8,headY+18);
    gg.bezierCurveTo(64-10,headY+24,64-18,headY+22,64-21,headY+8);
    gg.closePath();
  };
  if(dir===1){ cel(g,hairBack,hair,hairD); }
  else{
    cel(g,hairFront,hair,hairD);
    /* side locks */
    const lock=(x,s)=>(gg)=>{gg.moveTo(x,headY-6);gg.lineTo(x+4*s,headY-4);gg.lineTo(x+3*s,headY+20);gg.lineTo(x-1*s,headY+22);gg.closePath();};
    cel(g,lock(64-19,-1),hair,hairD);
    cel(g,lock(64+19,1),hair,hairD);
  }
  /* hair shine */
  g.beginPath();g.ellipse(64-6,headY-18,9,3.4,-0.35,0,6.3);g.fillStyle=hairL;g.globalAlpha=0.85;g.fill();g.globalAlpha=1;

  /* ---------- face ---------- */
  if(dir!==1){
    const ex=dir===2?64+6:64;
    const gap=dir===2?8:9;
    const eye=(x,flip)=>{
      g.beginPath();g.ellipse(x,headY+7,5.0,6.6,0,0,6.3);
      g.fillStyle='#eef3f9';g.fill();
      g.lineWidth=1.4;g.strokeStyle='#1a2130';g.stroke();
      g.beginPath();g.ellipse(x,headY+8,4.1,5.6,0,0,6.3);
      g.fillStyle=hexc(pal.accent);g.fill();
      g.beginPath();g.ellipse(x,headY+8,2.4,4.0,0,0,6.3);g.fillStyle='#0d131f';g.fill();
      g.beginPath();g.arc(x-1.6,headY+4.6,1.5,0,6.3);g.fillStyle='#ffffff';g.fill();
      g.beginPath();g.moveTo(x-6,headY-3.4);g.quadraticCurveTo(x,headY-6.2,x+6,headY-3.2);
      g.lineWidth=2;g.strokeStyle=hairD;g.stroke();
    };
    if(dir===2){ eye(ex); }
    else { eye(ex-gap); eye(ex+gap); }
    /* nose + mouth */
    if(dir===2){
      g.beginPath();g.moveTo(64+17,headY+11);g.lineTo(64+20,headY+13);g.lineWidth=1.6;g.strokeStyle=skinD;g.stroke();
      g.beginPath();g.moveTo(64+13,headY+17);g.lineTo(64+18,headY+17.5);g.lineWidth=1.8;g.strokeStyle='#7a3f45';g.stroke();
    }else{
      g.beginPath();g.moveTo(64,headY+13);g.lineTo(64,headY+15);g.lineWidth=1.4;g.strokeStyle=skinD;g.stroke();
      g.beginPath();g.moveTo(64-4,headY+18);g.quadraticCurveTo(64,headY+20,64+4,headY+18);g.lineWidth=1.8;g.strokeStyle='#7a3f45';g.stroke();
    }
  }
  /* ---------- accent scarf ---------- */
  g.beginPath();g.moveTo(50,shY-1);g.lineTo(78,shY-1);g.lineTo(76,shY+8);g.lineTo(52,shY+8);g.closePath();
  g.fillStyle=ac;g.fill();g.lineWidth=2;g.strokeStyle=shade(pal.accent,0.55);g.stroke();
  if(dir===1){ /* scarf tail down the back */
    g.beginPath();g.moveTo(64,shY+6);g.lineTo(70,shY+6);g.lineTo(68,shY+42);g.lineTo(62,shY+40);g.closePath();
    g.fillStyle=ac;g.fill();g.lineWidth=2;g.strokeStyle=shade(pal.accent,0.55);g.stroke();
  }
}
function H0(){return SPR_H;}

/* ---------- texture set per palette ---------- */
function buildSpriteSet(pal){
  const out={tex:[[],[],[]],mat:null};
  for(let d=0;d<3;d++){
    for(let p=0;p<3;p++){
      const cv=document.createElement('canvas');
      cv.width=SPR_W;cv.height=SPR_H;
      const g=cv.getContext('2d');
      g.lineCap='round';
      drawChar(g,pal,d,p);
      const t=new THREE.CanvasTexture(cv);
      if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace;
      t.minFilter=THREE.LinearMipmapLinearFilter;
      t.magFilter=THREE.LinearFilter;
      t.anisotropy=1;
      out.tex[d].push(t);
    }
  }
  return out;
}


/* ---------- رسومات مولّدة (PNG) كسبرايت ---------- */
const ART_TEX={};
function loadArtImage(src){
  return new Promise(function(res,rej){
    const im=new Image();
    im.onload=function(){res(im);};
    im.onerror=function(){rej(new Error('art: '+src.slice(0,40)));};
    im.src=src;
  });
}
function artTex(im,mirror){
  const cv=document.createElement('canvas');
  cv.width=im.width;cv.height=im.height;
  const g=cv.getContext('2d');
  if(mirror){g.translate(im.width,0);g.scale(-1,1);}
  g.drawImage(im,0,0);
  const t=new THREE.CanvasTexture(cv);
  if(THREE.SRGBColorSpace) t.colorSpace=THREE.SRGBColorSpace;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.anisotropy=1;
  return t;
}
async function loadSpriteArt(key){
  if(ART_TEX[key]) return ART_TEX[key];
  const a=(typeof ART!=='undefined')?ART[key]:null;
  if(!a) return null;
  const dirs=['front','back','side'];
  const set={tex:[[],[],[]],art:true};
  set.key=key;set.lazy=[false,false,false];
  for(let d=0;d<3;d++){
    const src=a[dirs[d]];
    if(src.lazy){set.lazy[d]=true;set.tex[d][0]=set.tex[0][0]||null;continue;}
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
  if(a.front&&a.front.talk2){ set.talk2=artTex(await loadArtImage(a.front.talk2),false); }
  if(a.front&&a.front.smile){ set.smile=artTex(await loadArtImage(a.front.smile),false); }
  ART_TEX[key]=set;
  return set;
}

function ensureLazy(key,d){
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

const SPRITE_H=2.06, SPRITE_W=SPRITE_H*SPR_W/SPR_H;
const ART_H=1.984, ART_W=ART_H*256/512;
function makeCharSprite(pal,artSet){
  const isArt=!!artSet;
  const set=artSet||buildSpriteSet(pal);
  const H=isArt?ART_H:SPRITE_H, W=isArt?ART_W:SPRITE_W;
  const mat=new THREE.MeshBasicMaterial({map:set.tex[0][0],transparent:false,alphaTest:0.45,side:THREE.DoubleSide,toneMapped:false,color:0xffffff});
  const geo=new THREE.PlaneGeometry(W,H);
  const plane=new THREE.Mesh(geo,mat);
  plane.position.y=H*0.5-0.03;
  const g=new THREE.Group();
  g.add(plane);
  let rim=null;
  if(isArt){
    const rm=new THREE.MeshBasicMaterial({map:set.tex[0][0],color:0x05080c,transparent:true,alphaTest:0.42,side:THREE.DoubleSide,toneMapped:false,depthWrite:false});
    rim=new THREE.Mesh(new THREE.PlaneGeometry(W*1.045,H*1.045),rm);
    rim.position.set(0,0,-0.02);
    rim.renderOrder=-1;
    plane.add(rim);
  }
  /* soft blob shadow: outer spread + tight contact core so he sits on the ground */
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.92,1.26),new THREE.MeshBasicMaterial({map:TEX_RADIAL,transparent:true,depthWrite:false,color:0x000000,opacity:0.8,toneMapped:false}));
  sh.rotation.x=-Math.PI/2;sh.position.y=0.026;
  g.add(sh);
  const sh2=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.56),new THREE.MeshBasicMaterial({map:TEX_RADIAL,transparent:true,depthWrite:false,color:0x000000,opacity:0.9,toneMapped:false}));
  sh2.rotation.x=-Math.PI/2;sh2.position.y=0.030;
  g.add(sh2);
  return {group:g,plane:plane,mat:mat,rim:rim,set:set,phase:Math.random()*6.28,dir:0,pose:0,facing:0,scale:1,h:H,art:isArt};
}

/* which drawing to show: 0=front 1=back 2=side */
function spriteDirF(facing,camYaw){
  let a=facing-(camYaw+Math.PI);
  while(a>Math.PI)a-=Math.PI*2;
  while(a<-Math.PI)a+=Math.PI*2;
  const A=Math.abs(a);
  if(A<Math.PI*0.34) return 1;   /* walking away from the camera */
  if(A>Math.PI*0.66) return 0;   /* walking toward the camera */
  return 2;
}


