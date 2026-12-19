/* ===== سُهيل — core ===== */
'use strict';
/* مدينة ثابتة كل مرة: مولد أرقام مبذور بدل Math.random */
(function(){
  let _s=0x2f6e2b1;
  Math.random=function(){
    _s=(_s*1664525+1013904223)&0x7fffffff;
    return _s/0x7fffffff;
  };
})();
const qs=(s)=>document.querySelector(s);
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const rndi=(a,b)=>Math.floor(rnd(a,b+1));
const pick=(a)=>a[Math.floor(Math.random()*a.length)];

const PAL={
  fog:0x0d1e28,
  asphalt:0x0d1317,
  walk:0x232830,
  curb:0x33393f,
  magenta:0xff3d8b, cyan:0x39e2ff, amber:0xffb455, violet:0xa06bff, green:0x63ffa5, red:0xff4a55,
  accent:0xf85080
};

const canvasEl=qs('#c');
/* لو الجهاز مش بيدعم WebGL: رسالة واضحة بدل شاشة بيضا */
function glOK(){
  try{
    var c=document.createElement('canvas');
    return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')||c.getContext('experimental-webgl')));
  }catch(e){return false;}
}
if(!glOK()){
  document.body.innerHTML='<div id="nogl"><h2>جهازك مش بيدعم WebGL</h2><p>المتصفح اللي بتستخدمه مش بيقدر يشغّل الرسومات 3D. جرّب تفتح اللينك في Chrome أو تحدّث المتصفح.</p></div>';
  throw new Error('no-webgl');
}
const renderer=new THREE.WebGLRenderer({canvas:canvasEl,antialias:false,powerPreference:'high-performance',stencil:false});
renderer.setClearColor(0x04060e,1);
if('outputColorSpace' in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;

const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(PAL.fog,0.0092);
const camera=new THREE.PerspectiveCamera(52,1,0.1,420);

/* ---- toon ramp: 4 hard steps ---- */
const RAMP=(()=>{
  const d=new Uint8Array([118,170,215,255]);
  const t=new THREE.DataTexture(d,4,1,THREE.RedFormat);
  t.minFilter=t.magFilter=THREE.NearestFilter;
  t.generateMipmaps=false; t.needsUpdate=true;
  return t;
})();

const MAT_SOLID=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:RAMP,side:THREE.DoubleSide});
const MAT_GLOW=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:THREE.DoubleSide});
const MAT_DARK=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:RAMP,side:THREE.DoubleSide,fog:true});

/* ---- lights ---- */
const moonLight=new THREE.DirectionalLight(0xc6dcff,3.1);
moonLight.position.set(-38,52,-46);
scene.add(moonLight);
const hemi=new THREE.HemisphereLight(0x5a7fbf,0x1a2230,2.3);
scene.add(new THREE.AmbientLight(0x33465c,0.7));
scene.add(hemi);
const fill=new THREE.DirectionalLight(0x8fc0ff,1.15);
fill.position.set(36,18,30);
scene.add(fill);
const fill2=new THREE.DirectionalLight(0xffa9c8,0.55);
fill2.position.set(-34,14,-46);
scene.add(fill2);
const playerGlow=new THREE.PointLight(0xffb9d2,1.4,9,2);
playerGlow.position.set(0,2,0);
scene.add(playerGlow);

/* ---- sky ---- */
const skyMat=new THREE.ShaderMaterial({
  side:THREE.BackSide, depthWrite:false,
  uniforms:{
    top:{value:new THREE.Color(0x03050c)},
    mid:{value:new THREE.Color(0x0a1626)},
    hor:{value:new THREE.Color(0x1d4650)},
    glow:{value:new THREE.Color(0x4a2b3a)}
  },
  vertexShader:'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:[
    'uniform vec3 top,mid,hor,glow; varying vec3 vP;',
    'void main(){',
    ' float h=normalize(vP).y;',
    ' vec3 c=mix(hor,mid,smoothstep(0.0,0.34,h));',
    ' c=mix(c,top,smoothstep(0.24,0.85,h));',
    ' float g=pow(max(0.0,1.0-abs(h-0.03)*5.5),2.0);',
    ' c+=glow*g*0.55;',
    ' gl_FragColor=vec4(c,1.0);',
    '}'
  ].join('\n')
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(320,24,16),skyMat));
const moonTex=(function(){
  const c=cvs(256,256),x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,10,128,128,128);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.16,'rgba(240,246,255,0.95)');
  g.addColorStop(0.22,'rgba(200,220,255,0.28)');g.addColorStop(0.55,'rgba(150,190,255,0.07)');g.addColorStop(1,'rgba(120,160,255,0)');
  x.fillStyle=g;x.fillRect(0,0,256,256);return texFrom(c);
})();
const starGeo=(function(){
  const N=420,p=new Float32Array(N*3),c=new Float32Array(N*3);
  for(let i=0;i<N;i++){
    const a=rnd(0,Math.PI*2),e=rnd(0.06,1.4),r=290;
    p[i*3]=Math.cos(a)*Math.cos(e)*r;
    p[i*3+1]=Math.sin(e)*r*0.9+10;
    p[i*3+2]=Math.sin(a)*Math.cos(e)*r;
    const b=0.5+Math.random()*0.5;
    c[i*3]=b*0.85;c[i*3+1]=b*0.9;c[i*3+2]=b;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  return g;
})();
scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({size:2.2,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0.9,depthWrite:false,fog:false,toneMapped:false})));
const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:moonTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,opacity:0.95}));
moon.scale.set(58,58,1);moon.position.set(-52,80,-296);
scene.add(moon);

/* ---- textures ---- */
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function texFrom(c){const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.needsUpdate=true;return t;}
function radialTex(size){
  size=size||128;
  const c=cvs(size,size),x=c.getContext('2d');
  const g=x.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  g.addColorStop(0,'rgba(255,255,255,1)');
  g.addColorStop(0.22,'rgba(255,255,255,0.62)');
  g.addColorStop(0.55,'rgba(255,255,255,0.16)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,size,size);
  return texFrom(c);
}
function streakTex(){
  const c=cvs(64,256),x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'rgba(255,255,255,0.95)');
  g.addColorStop(0.18,'rgba(255,255,255,0.55)');
  g.addColorStop(0.6,'rgba(255,255,255,0.14)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,256);
  const c2=cvs(64,256),x2=c2.getContext('2d');
  x2.drawImage(c,0,0);
  return texFrom(c2);
}
const TEX_RADIAL=radialTex(128);
const TEX_STREAK=streakTex();
const TEX_NEONPOOL=(function(){
  const c=cvs(128,128),x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,2,64,64,62);
  g.addColorStop(0,'rgba(255,255,255,0.85)');
  g.addColorStop(0.45,'rgba(255,255,255,0.35)');
  g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.beginPath();x.ellipse(64,64,60,60,0,0,7);x.fill();
  return texFrom(c);
})();

function asphaltTex(){
  const c=cvs(256,256),x=c.getContext('2d');
  x.fillStyle='#0c1216';x.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){
    const v=Math.random();
    x.fillStyle=v>0.85?'rgba(120,140,155,0.10)':(v>0.5?'rgba(30,44,52,0.55)':'rgba(6,10,13,0.6)');
    x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2);
  }
  const g=x.createLinearGradient(0,0,256,0);
  g.addColorStop(0,'rgba(20,40,52,0.18)');g.addColorStop(0.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,40,52,0.18)');
  x.fillStyle=g;x.fillRect(0,0,256,256);
  const t=texFrom(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function walkTex(){
  const c=cvs(128,128),x=c.getContext('2d');
  x.fillStyle='#23282f';x.fillRect(0,0,128,128);
  /* بلاط مربعات: كل بلاطة بدرجة مختلفة شوية */
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const v=Math.random();
    x.fillStyle=v>0.66?'rgba(60,70,80,0.30)':(v>0.33?'rgba(30,37,44,0.35)':'rgba(14,19,24,0.35)');
    x.fillRect(i*32+1,j*32+1,30,30);
  }
  /* الفواصل */
  x.strokeStyle='rgba(8,11,14,0.95)';x.lineWidth=4;
  for(let i=0;i<=128;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke();}
  /* لمعة على حرف كل بلاطة */
  x.strokeStyle='rgba(150,170,190,0.10)';x.lineWidth=1;
  for(let i=0;i<=128;i+=32){x.beginPath();x.moveTo(i+2,0);x.lineTo(i+2,128);x.stroke();x.beginPath();x.moveTo(0,i+2);x.lineTo(128,i+2);x.stroke();}
  for(let i=0;i<400;i++){x.fillStyle='rgba(255,255,255,'+(Math.random()*0.03)+')';x.fillRect(Math.random()*128,Math.random()*128,2,2);}
  const t=texFrom(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
const TEX_ASPHALT=asphaltTex();
const TEX_WALK=walkTex();

/* ---- road detail textures ---- */
function crackTex(){
  const c=cvs(256,256),x=c.getContext('2d');
  x.clearRect(0,0,256,256);
  for(let i=0;i<5;i++){
    let px=Math.random()*256,py=Math.random()*256;
    x.strokeStyle='rgba(0,0,0,0.55)';x.lineWidth=0.5+Math.random()*0.4;
    x.beginPath();x.moveTo(px,py);
    const seg=3+Math.floor(Math.random()*3);
    for(let s2=0;s2<seg;s2++){px+=(Math.random()-0.5)*22;py+=(Math.random()-0.5)*22;x.lineTo(px,py);}
    x.stroke();
  }
  const t=texFrom(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function puddleTex(){
  const c=cvs(256,256),x=c.getContext('2d');
  x.clearRect(0,0,256,256);
  x.beginPath();
  const n=16;
  for(let i=0;i<=n;i++){
    const a=i/n*Math.PI*2;
    const r=84+Math.sin(a*3.1)*15+Math.sin(a*5.7+1.2)*9+Math.cos(a*2.3)*7;
    const px=128+Math.cos(a)*r,py=128+Math.sin(a)*r*0.85;
    if(i===0)x.moveTo(px,py);else x.lineTo(px,py);
  }
  x.closePath();
  const g=x.createRadialGradient(120,108,8,128,128,104);
  g.addColorStop(0,'rgba(26,46,64,0.55)');
  g.addColorStop(0.5,'rgba(10,22,32,0.68)');
  g.addColorStop(1,'rgba(4,8,12,0.85)');
  x.fillStyle=g;x.fill();
  x.save();x.clip();
  for(let i=0;i<14;i++){
    x.fillStyle='rgba(206,240,255,'+(0.22+Math.random()*0.22)+')';
    x.fillRect(34+Math.random()*180,40+Math.random()*160,1.5+Math.random()*3.5,16+Math.random()*40);
  }
  x.restore();
  return texFrom(c);
}
function manholeTex(){
  const c=cvs(128,128),x=c.getContext('2d');
  x.fillStyle='#1b2228';x.beginPath();x.arc(64,64,62,0,7);x.fill();
  x.strokeStyle='#39454f';x.lineWidth=5;x.beginPath();x.arc(64,64,57,0,7);x.stroke();
  x.strokeStyle='#2b343c';x.lineWidth=3;
  for(let r=46;r>10;r-=12){x.beginPath();x.arc(64,64,r,0,7);x.stroke();}
  x.strokeStyle='#232b32';x.lineWidth=2;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.beginPath();x.moveTo(64+Math.cos(a)*12,64+Math.sin(a)*12);x.lineTo(64+Math.cos(a)*52,64+Math.sin(a)*52);x.stroke();}
  return texFrom(c);
}

/* ---- neon text texture ---- */
function neonTex(text,colorHex){
  const W=512,H=160;
  const c=cvs(W,H),x=c.getContext('2d');
  x.clearRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='middle';
  x.direction='rtl';
  let size=92;
  x.font='900 '+size+'px "Noto Kufi Arabic","Noto Sans Arabic",Tahoma,sans-serif';
  let w=x.measureText(text).width;
  if(w>W-40){size=Math.floor(size*(W-40)/w);x.font='900 '+size+'px "Noto Kufi Arabic","Noto Sans Arabic",Tahoma,sans-serif';}
  const col='#'+colorHex.toString(16).padStart(6,'0');
  x.shadowColor=col;
  x.shadowBlur=34;x.fillStyle=col;x.globalAlpha=0.55;x.fillText(text,W/2,H/2);
  x.shadowBlur=18;x.globalAlpha=0.9;x.fillText(text,W/2,H/2);
  x.shadowBlur=6;x.globalAlpha=1;x.fillStyle=col;x.fillText(text,W/2,H/2);
  x.shadowBlur=0;x.globalAlpha=0.85;x.fillStyle='#ffffff';
  x.font='900 '+Math.round(size*0.97)+'px "Noto Kufi Arabic","Noto Sans Arabic",Tahoma,sans-serif';
  x.fillText(text,W/2,H/2);
  const t=texFrom(c);
  return {tex:t,w:w,h:size};
}

/* ---- geometry builder (merged, vertex-coloured) ---- */
/* build-time transform: lets a whole street be built in local coords then rotated into place */
let BT=null;
function btX(x,z){
  if(!BT) return {x:x,z:z};
  return {x:x*BT.c+z*BT.s+BT.ox, z:-x*BT.s+z*BT.c+BT.oz};
}
function BP(o){
  if(!BT) return o;
  const p=btX(o.x,o.z);o.x=p.x;o.z=p.z;
  if(o.rotY!==undefined) o.rotY=o.rotY+BT.a;
  return o;
}
class Builder{
  constructor(flat){this.p=[];this.n=[];this.c=[];this.uv=[];this.flat=!!flat;}
  _v(x,y,z,nx,ny,nz,col){
    if(BT){
      const X=x*BT.c+z*BT.s+BT.ox, Z=-x*BT.s+z*BT.c+BT.oz;
      const NX=nx*BT.c+nz*BT.s, NZ=-nx*BT.s+nz*BT.c;
      x=X;z=Z;nx=NX;nz=NZ;
    }
    this.p.push(x,y,z);this.n.push(nx,ny,nz);
    const f=this.flat?1:(0.78+0.22*clamp((y+1)/14,0,1));
    this.c.push(col.r*f,col.g*f,col.b*f);
    this.uv.push(0,0);
  }
  quad(a,b,c,d,nx,ny,nz,col){
    this._v(a[0],a[1],a[2],nx,ny,nz,col);
    this._v(b[0],b[1],b[2],nx,ny,nz,col);
    this._v(c[0],c[1],c[2],nx,ny,nz,col);
    this._v(a[0],a[1],a[2],nx,ny,nz,col);
    this._v(c[0],c[1],c[2],nx,ny,nz,col);
    this._v(d[0],d[1],d[2],nx,ny,nz,col);
  }
  box(cx,cy,cz,w,h,d,col){
    const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,col);
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,col);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,col);
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,col);
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,col);
    this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,-1,0,col);
  }
  planeY(cx,cy,cz,w,d,col){
    this.quad([cx-w/2,cy,cz+d/2],[cx+w/2,cy,cz+d/2],[cx+w/2,cy,cz-d/2],[cx-w/2,cy,cz-d/2],0,1,0,col);
  }
  planeX(cx,cy,cz,w,h,col,dir){
    const s=dir||1;
    this.quad([cx,cy-h/2,cz+w/2],[cx,cy-h/2,cz-w/2],[cx,cy+h/2,cz-w/2],[cx,cy+h/2,cz+w/2],s,0,0,col);
  }
  planeZ(cx,cy,cz,w,h,col,dir){
    const s=dir||1;
    this.quad([cx-w/2,cy-h/2,cz],[cx+w/2,cy-h/2,cz],[cx+w/2,cy+h/2,cz],[cx-w/2,cy+h/2,cz],0,0,s,col);
  }
  cyl(cx,cy,cz,r,h,col,seg){
    seg=seg||10;
    let g=new THREE.CylinderGeometry(r,r,h,seg,1,false);
    g=g.toNonIndexed();
    g.translate(cx,cy,cz);
    const pos=g.attributes.position,nor=g.attributes.normal;
    for(let i=0;i<pos.count;i++){
      this._v(pos.getX(i),pos.getY(i),pos.getZ(i),nor.getX(i),nor.getY(i),nor.getZ(i),col);
    }
    g.dispose();
  }
  sphere(cx,cy,cz,r,col,seg){
    seg=seg||8;
    let g=new THREE.SphereGeometry(r,seg,Math.max(4,seg-2));
    g=g.toNonIndexed();
    g.translate(cx,cy,cz);
    const pos=g.attributes.position,nor=g.attributes.normal;
    for(let i=0;i<pos.count;i++){
      this._v(pos.getX(i),pos.getY(i),pos.getZ(i),nor.getX(i),nor.getY(i),nor.getZ(i),col);
    }
    g.dispose();
  }
  reset(){this.p.length=0;this.n.length=0;this.c.length=0;this.uv.length=0;}
  geom(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    return g;
  }
  mesh(mat){
    const m=new THREE.Mesh(this.geom(),mat||MAT_SOLID);
    m.frustumCulled=true;
    return m;
  }
}
const C=(h)=>new THREE.Color(h);


