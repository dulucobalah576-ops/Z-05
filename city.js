'use strict';
const T=THREE, $=id=>document.getElementById(id), V=T.Vector3, pi=Math.PI, {sin,cos,min,max,abs,sqrt}=Math;
const scene=new T.Scene, camera=new T.PerspectiveCamera(47,1,.08,430), renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false});
function resize(){renderer.setPixelRatio(min(devicePixelRatio,1.45,Math.max(.75,1600/innerWidth)));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}resize();onresize=resize;
scene.fog=new T.FogExp2(0xc5e4f3,.0084);
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const sky=paint(1024,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);for(let [p,v] of [[0,'#246ac6'],[.31,'#66bbef'],[.5,'#fffbde'],[.51,'#88a6bb'],[1,'#42546a']])g.addColorStop(p,v);c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<18;i++){c.fillStyle=i%2?'#ffffff':'#384b62';c.fillRect(i*59,212-i%4*12,30,98)}});sky.mapping=T.EquirectangularReflectionMapping;scene.environment=sky;
let dome=new T.Mesh(new T.SphereGeometry(390,48,28),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying float h;void main(){h=position.y/390.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.88,.95,1.),vec3(.18,.59,.94),smoothstep(-.09,.72,h)),1.);}'}));scene.add(dome);
scene.add(new T.HemisphereLight(0xeaf5ff,0xffe0c3,1.7));const sun=new T.DirectionalLight(0xfff0d6,2.2);scene.add(sun,sun.target);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:115});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025;sun.shadow.bias=-.0003;
let seed=71;function rng(){seed=(seed*16807)%2147483647;return seed/2147483647}
let mats=new Map;function mat(c,m=0,r=.78){if(c.isMaterial)return c;let k=[c,m,r].join();if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,envMapIntensity:m?1:.18}));return mats.get(k)}
const lit=c=>new T.MeshBasicMaterial({color:c});
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,x,y,z){return add(p,new T.Group,x,y,z)}
function mesh(p,g,c,x,y,z,a=1,b=1,d=1){let o=add(p,new T.Mesh(g,mat(c)),x,y,z);o.scale.set(a,b,d);o.castShadow=o.receiveShadow=true;return o}
const cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,26,16),tube=new T.CylinderGeometry(1,1,1,14),leaf=new T.IcosahedronGeometry(1,1);
const box=(p,c,...a)=>mesh(p,cube,c,...a), oval=(p,c,...a)=>mesh(p,ball,c,...a),cyl=(p,c,x,y,z,r,h)=>mesh(p,tube,c,x,y,z,r,h,r);
function label(p,s,x,y,z,w,h,bg='#142d3e',fg='#ffffff'){let t=paint(768,160,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold 90px Arial';c.textAlign='center';c.fillText(s,W/2,113,690)});t.anisotropy=4;return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}),x,y,z)}
const blocks=group(scene),road=0x536170,cream=0xfff0d7,ink=0x233849,glass=mat(0x37738c,.37,.23),white=0xf9f6eb;
const ground=box(blocks,0x96bf79,0,-.26,0,460,.4,460);
const pavement=paint(512,512,c=>{let img=c.createImageData(512,512);for(let i=0;i<img.data.length;i+=4){let d=(rng()-.5)*27;img.data.set([78+d,91+d,104+d,255],i)}c.putImageData(img,0,0)});
pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.anisotropy=4;
const stops=['Home','Office','Mini Market','Mall','City Tour'],accent=[0xdd7453,0x206590,0x158c76,0xb06652],signals=[];
function tree(p,x,z,h=1){let g=group(p,x,0,z);g.scale.setScalar(h);cyl(g,0x77513d,0,1.48,0,.15,3);for(let i=0;i<5;i++)mesh(g,leaf, [0x308764,0x55a653,0x80b953,0x4b995a,0x8cc950][i],sin(i*1.6)*.83,3.25+i*.36,cos(i*1.6)*.76,1.44,1.48,1.38)}
const facades=[['#246188','#94c3d0'],['#30526b','#7fa0b3'],['#2c6875','#9ec9c8']].map(([a,b])=>new T.MeshStandardMaterial({map:paint(1024,128,(c,w,h)=>{
let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.fillRect(0,0,w,h);
for(let i=0;i<16;i++){c.fillStyle=i%5===0?'#ffda8855':'#0c30502a';c.fillRect(i*64,0,54,i%3===0?93:45);c.fillStyle='#163751';c.fillRect(i*64,0,5,128);c.fillRect(0,94,1024,3)}
}),envMapIntensity:.09}));
function tower(p,x,z,w,d,n,i){let h=3*n,c=[0xf3dab6,0xe9ebeb,0xb1cad0,0xf5b28a,0x8cb7c3][i%5];box(p,c,x,h/2,z,w,h,d);for(let j=0;j<n;j++){box(p,facades[i%3],x,1.65+j*3,z,w+.26,2.15,d+.26);box(p,cream,x,j*3+.34,z,w+.4,.21,d+.4)}for(let j=-w/2;j<=w/2;j+=3)box(p,c,x+j,h/2,z,.28,h,d+.47);for(let j=-d/2;j<=d/2;j+=3)box(p,c,x,h/2,z+j,w+.46,h,.26);box(p,ink,x,h+.5,z,w*.56,1,d*.7)}
const mod=(s,n)=>(s%n+n)%n,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
const asphalt=new T.MeshStandardMaterial({map:pavement,envMapIntensity:.1}), up=new V(0,1,0),q=pi/2;
const rot=(k,x,z)=>new V(x,0,z).applyAxisAngle(up,k*q), polar=(a,r)=>new V(r*sin(a),0,r*cos(a));
const path=(points,loop=false)=>new T.CatmullRomCurve3(points,loop,'centripetal');
const doors=[],peds=[],roads=[],lights=[],drops=[],districts=['Cedar Lane','Axis Boulevard','Canal Street','Gallery Avenue'];
function ribbon(pts,width,y,material,offset=0){
 let v=[],ix=[],uv=[];pts.forEach((p,i)=>{
 let d=pts[min(i+1,pts.length-1)].clone().sub(pts[max(i-1,0)]).normalize();
 for(let a of [offset-width/2,offset+width/2]){let x=p.x+d.z*a,z=p.z-d.x*a;v.push(x,y,z);uv.push(x/6,z/6)}
 let j=2*i;if(i)ix.push(j-2,j,j-1,j-1,j,j+1)});
 let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();mesh(blocks,geo,material).castShadow=false;
}
function street(pts,wide,gaps,base=0){
 roads.push(pts);ribbon(pts,wide+5,-.024,0xd8d5c8);ribbon(pts,wide,base,asphalt);
 let seg=[],dist=0;
 function flush(){if(seg.length>1)for(let j of [-1,1])ribbon(seg,.113,.014,white,j*(wide/2-.42));seg=[]}
 pts.forEach((p,i)=>{if(!i)return;let d=p.clone().sub(pts[i-1]);dist+=d.length();if(gaps(p,i)){flush();return}seg.push(p);if(dist>5){let bar=box(blocks,0xffd36c,p.x,.015,p.z,.128,.012,2.35);bar.rotation.y=Math.atan2(d.x,d.z);dist=0}});flush()
}
const shift=(k,z)=>[6,-8,0,9][k]*sin(pi*clamp((z-24)/40))**2+[0,4,-5,3][k]*sin(pi*clamp((z-72)/29))**2;
const radial=(k,z,lane)=>rot(k,shift(k,z)+lane,z);
const outer=Array.from({length:601},(_,i)=>polar(i*pi/300,68+5*sin(i*pi/150)**2));
street(outer,10,p=>min(abs(p.x),abs(p.z))<6,.002);
street(Array.from({length:201},(_,i)=>polar(i*pi/100,15)),10,p=>min(abs(p.x),abs(p.z))<6,.003);
for(let k=0;k<4;k++){
 const g=group(blocks);g.rotation.y=k*q;
 street(Array.from({length:201},(_,i)=>radial(k,13+i*.5,0)),10,p=>{let z=p.clone().applyAxisAngle(up,-k*q).z;return z<21||abs(z-68)<6||z>96},.005)
 cyl(g,asphalt,0,-.043,68,10.35,.105);
 box(g,asphalt,1,-.035,109,25,.085,26);box(g,0xe2dccc,13.45,.01,109,4,.08,26);
 for(let j of [-1,1]){for(let x of [-8,8])box(g,white,x,.021,107+j*3.54,5.4,.015,.115);box(g,white,8+j*1.91,.021,107,.11,.015,7.1)}
 for(let z of [99,115])for(let x of [-10,-6,6,10])box(g,white,x,.022,z,.108,.014,6)
 for(let j of [-1,1]){for(let x of [-4,-3,-2,-1,0,1,2,3,4])box(g,white,x,.025,68+7*j,.57,.015,1.73);
 
 
 // Lamps face incoming cars, on the far side of the junction.
 let signal=group(scene);signal.rotation.y=k*q;let arm=group(signal,j*5.52,0,68+j*5.75);arm.rotation.y=j===1?pi:0;
 cyl(arm,ink,0,2.8,0,.111,5.6);box(arm,ink,1.53,5.5,0,3.22,.143,.15);box(arm,ink,3,4.74,0,.72,1.97,.39);
 lights.push({k,j,lenses:[0,1,2].map(i=>oval(arm,lit(0x152333),3,5.31-i*.565,.216,.223,.223,.09))});
 box(g,white,j*2.45,.025,68-j*8.8,4.51,.013,.2);
 }
 let fac=group(g,16,0,107);fac.rotation.y=-q;
let w=[13,21,17,26][k],h=[3.6,21,4.4,10][k],color=accent[k];
 box(fac,cream,0,1.76,-8,w,3.52,1);box(fac,white,0,3.56,-4,w,.34,8);
 for(let j of [-1,1]){
 let a=(w-2.8)/2;
 box(fac,cream,j*(1.4+a/2),1.65,-3.6,a,3.3,7.2);box(fac,glass,j*(1.4+a/2),1.75,.04,a-.21,2.87,.09);
 for(let x=1.46;x<=w/2;x+=1.85)box(fac,white,x*j,1.73,.15,.14,3.46,.34);
 let doorGroup=group(scene);doorGroup.rotation.y=k*q;let pivot=group(doorGroup,16,0,107);pivot.rotation.y=-q;
 let slide=group(pivot,j*.69,0,.24);box(slide,glass,0,1.64,0,1.39,3.28,.125);box(slide,trimColor(),-j*.54,1.43,.108,.047,.76,.07);
 box(slide,ink,-j*.68,1.63,.01,.044,3.25,.14);doors.push({slide,k,j});
 for(let z of [5.2,9.1]){box(g,cream,13,.38,107+z*j,1.34,.75,3.1);for(let a=-1;a<=1;a++)mesh(g,leaf,0x348564,13,1.07,107+z*j+a,.74,.58,.73)}
 }
 function trimColor(){return 0xffd681}
 box(fac,0xd8cebe,0,.02,-3.7,3,.06,8.4);box(fac,lit(0xffefc2),0,3.345,-3,1.7,.06,4)
box(fac,color,0,3.25,.65,w+.6,.42,1.86);
if(!k){for(let j of [-1,1]){box(fac,color,0,4.43,-5+j*2.75,w+1,.27,6.14).rotation.x=j*.35;box(fac,cream,4,4,-6,.9,4,.9)}}
if(k===1||k===3)tower(group(fac,0,3.6,0),0,-5,w-.4,9.98,Math.ceil((h-3)/3),k);
if(k===2)for(let j=0;j<24;j++)box(fac,j%2?white:color,(j-11.5)*.72,3.01,1.39,.72,.46,.48);
label(fac,['H O M E','A X I S   /   OFFICE','FRESH   MINI MARKET','A U R A     M A L L'][k],0,3.92,1.64,k?8:3.5,1.14,['#884b32','#143650','#087961','#933d3a'][k]);
 for(let a of [-1,1]){
 let sl=group(fac,a*1.32,1.6,-4.65);box(sl,0x80523b,0,0,0,.08,3.2,5);
 for(let z=-2;z<=2;z+=.42)box(sl,0xc99358,-.07*a,0,z,.085,3.23,.17);
 cyl(fac,cream,a*.94,.44,-2.3,.24,.84);mesh(fac,leaf,0x428954,a*.94,1.19,-2.3,.37,.56,.37)
}
label(fac,['WELCOME','AXIS','FRESH','AURA'][k],0,1.84,-7.3,2.6,.68);
let sign=group(g,11.5,0,102);sign.rotation.y=-q;cyl(sign,ink,0,1.36,0,.061,2.72);label(sign,'P',0,2.41,.1,.88,.88,'#1567b2');
 for(let x of [-1,1]){
 for(let z of [30,38,47,56,77,85,94]){if(k===2&&z>=38&&z<56)continue;
 let a=shift(k,z)+x*8.6;
 tree(g,a,z,.74+rng()*.46);
 let m=group(g,a-x*.9,0,z+3);cyl(m,ink,0,2.9,0,.069,5.8);box(m,ink,-x,5.81,0,2.12,.12,.17);box(m,white,-x*1.86,5.72,0,.7,.13,.36)
 }
 for(let z of [35,51,84]){if(k===2&&z<60)continue;let a=x*21+shift(k,z);tower(g,a,z,14,13,3+Math.floor(rng()*7),k+(z%4))}
 for(let z of [105,124]){if(x<0)tower(g,-23,z,15,16,3+k,k);for(let t=0;t<4;t++)tree(g,x*(16+t*5),z+8,.9+rng()*.51)}
 for(let n=0;n<13;n++){let t=.13+n*.105,r=83+2*sin(5*t);tree(g,sin(t)*r,cos(t)*r,.85+.45*rng())}
 }
 for(let n=0;n<7;n++){let a=.29+.17*n,r=105+11*sin(n*2);tower(g,r*sin(a),r*cos(a),13,12,5+Math.floor(rng()*9),n+k)}
 for(let n=0;n<22;n++){let a=.48+rng()*.61,r=33+rng()*26;if(k!==2&&k!==1)tree(g,r*sin(a),r*cos(a),.7+.65*rng())}
 for(let z of [26,91]){let m=group(g,-9.65,0,z);cyl(m,ink,0,1.87,0,.075,3.75);label(m,districts[k].toUpperCase(),0,3.46,.08,4.7,.87,'#106858');let back=group(m);back.rotation.y=pi;label(back,'FOUNTAIN PLAZA',0,3.46,.08,4.7,.87,'#106858')}
}
// Central water garden and kinetic gold sculpture
const teal=mat(0x32c8da,.23,.17),bronze=mat(0xffab28,.62,.23),plaza=group(blocks);
cyl(plaza,0x50a76a,0,.096,0,9.63,.18);cyl(plaza,cream,0,.39,0,7.2,.77);cyl(plaza,teal,0,.79,0,6.86,.08);
for(let n=0;n<32;n++){let a=n*pi/16,x=sin(a),z=cos(a);
 mesh(plaza,leaf,n%2?0xf76779:0xffcb60,x*8.41,.41,z*8.41,.55,.32,.56);
 let curve=new T.QuadraticBezierCurve3(new V(x*6.41,.86,z*6.41),new V(x*4.29,6.1+n%2*2,z*4.29),new V(x*2,.86,z*2));
 mesh(plaza,new T.TubeGeometry(curve,22,.049,6,false),lit(0x92f0ff));drops.push(curve)
}
const spray=mesh(scene,new T.BufferGeometry(),new T.PointsMaterial({color:0xffffff,size:.124}),0,0,0);
scene.remove(spray);let pointGeo=new T.BufferGeometry();pointGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(32*14*3),3));scene.add(new T.Points(pointGeo,spray.material));
cyl(plaza,ink,0,1.83,0,1.81,2.24);const art=group(scene,0,6.35,0);
mesh(art,new T.TorusKnotGeometry(2.12,.34,128,10,2,3),bronze);oval(art,lit(0xfff8bd),0,0,0,.72,.72,.72);
for(let k=0;k<4;k++){let park=group(blocks);park.rotation.y=k*q;
 let base=group(park,33,0,33);cyl(base,cream,0,.32,0,7,.62);cyl(base,ink,0,1,0,2.7,1.6);
 for(let j of [-1,1]){let o=mesh(base,new T.TorusGeometry(3.6,.44,10,52),j===1?bronze:glass,0,5.2,0);o.rotation.y=j*.84;o.rotation.x=.4}
 for(let t of [-1,1]){let b=group(park,33+8*t,0,33);for(let n=0;n<4;n++)box(b,0xbb7545,n*.155,.53,0,.142,.088,2.36);for(let a of [-1,1])box(b,ink,.22,.27,a,.41,.54,.12)}
}
// Canal and tied arch bridge
box(blocks,teal,0,-.035,-44,93,.032,15);
for(let j of [-1,1]){
 for(let side of [-1,1])box(blocks,cream,side*26,.04,-44+j*7.6,38,.13,.36);
 for(let x of [-1,1])box(blocks,0x8a9a9d,x*26,.15,-44+j*7.7,37,.3,.28);
 let pts=[];for(let i=0;i<=32;i++){let z=-55+i*22/32,y=1+7.4*sin(i*pi/32);pts.push(new V(j*6.15,y,z));if(i%2===0)cyl(blocks,white,j*6.15,y/2,z,.048,y)}
 mesh(blocks,new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,.259,10,false),0xe57346);
 box(blocks,ink,j*6.15,.87,-44,.15,.163,23);
 for(let i=0;i<55;i++)box(blocks,lit(0x9aebee),j*(8+rng()*36),-.009,-44+rng()*14-7,rng()*1.5,.009,.086)
}
// Landscaped courtyards and café terraces on the ring road.
for(let k=0;k<4;k++){
 let zone=group(blocks);zone.rotation.y=k*q;
 for(let i=-3;i<=3;i++)tower(zone,18*i,147+10*cos(i),15,16,3+(i+4+k)%7,i+3+k);
 for(let j of [-1,1]){
  for(let z=96;z<120;z+=3)if(j<0||abs(z-107)>4)mesh(zone,leaf,0x54a05b,j*14.5,.67,z,1.05,.85,1.7);
  if(j<0)for(let z of [102,110,117])tree(zone,j*18,z,1.07);
 }
 for(let n=0;n<5;n++){
 let a=.44+.17*n,terrace=group(zone,89*sin(a),0,89*cos(a));terrace.rotation.y=a;
 cyl(terrace,cream,0,.05,0,4.8,.12);
 cyl(terrace,ink,0,1.58,0,.064,3.1);
 cyl(terrace,0xc4935b,0,1.06,0,1.33,.13);
 mesh(terrace,new T.ConeGeometry(2.66,.99,12),n%2?0xf67953:0x229d99,0,3.2,0);
 for(let t=0;t<4;t++){
 let chair=group(terrace,0,0,0);chair.rotation.y=t*q;
 box(chair,0x945c3c,0,.58,1.77,.76,.11,.75);box(chair,0xb17749,0,.96,2.12,.79,.91,.098);
 for(let side of [-1,1])box(chair,ink,side*.29,.31,1.77,.063,.58,.61)
 }
 }
}
// Batch static city geometry by material and shape.
blocks.updateMatrixWorld();let batches=new Map;blocks.traverse(o=>{if(!o.isMesh)return;let key=o.geometry.id+'-'+o.material.id;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)});
for(let arr of batches.values()){let o=arr[0],b=new T.InstancedMesh(o.geometry,o.material,arr.length);arr.forEach((m,i)=>b.setMatrixAt(i,m.matrixWorld));b.castShadow=o.castShadow;b.receiveShadow=true;scene.add(b)}scene.remove(blocks)
// Each journey is built from street centerlines, turning arcs and parking bays.
const total=outer.length-1;
function itinerary(from,to,tour){
 let pts=[],checks=[],notes=[];
 const mark=(name)=>notes.push({name,index:pts.length-1}),put=p=>pts.push(p), local=(k,x,z)=>put(rot(k,x,z));
 const roadPart=(k,a,b,side)=>{for(let z=a;side*z<=side*b;z+=2*side)put(radial(k,z,side*2.48))};
 function stop(k,j){checks.push({k,j,p:radial(k,68-j*12.1,2.48*j)})}
 local(from,8,107);local(from,8,112);local(from,7.7,115);local(from,5.5,118);local(from,2.8,118.7);local(from,-.4,117.7);local(from,-2.48,114);
 mark("garage");roadPart(from,110,82,-1);stop(from,-1);
 let k=from;
 if(tour){
 mark("left");local(from,-2.48,78);local(from,-4,72.8);local(from,-8,71);
 for(let i=10;i<=260;i+=2){let a=from*q-i*pi/180;put(polar(a,70.5+5*sin(2*a)**2))}
 mark("right");k=mod(from+1,4);
 local(k,8,70);local(k,2,69);local(k,-1.64,66);local(k,-2.48,62);
 }else roadPart(from,80,62,-1);
 roadPart(k,60,26,-1);mark("enter");local(k,-2.6,22);local(k,-4.25,17.4);
 let arcs=mod(k-to,4)||4;
 for(let i=30;i<=arcs*90-30;i+=5)put(polar(k*q-i*pi/180,15));
 mark("leave");local(to,4.25,17.4);local(to,2.6,22);roadPart(to,26,92,1);stop(to,1);mark("bay");
 local(to,shift(to,94)+2.48,94);local(to,3.25,97);local(to,6.97,100.7);local(to,8,103.55);local(to,8,107);
 let c=path(pts);c.arcLengthDivisions=2500;c.updateArcLengths();let length=c.getLength();
 let sample=d=>c.getPointAt(clamp(d/length));
 for(let check of checks){let best=Infinity;for(let d=0;d<length;d+=.12){let t=sample(d).distanceToSquared(check.p);if(t<best){best=t;check.d=d}}}
 // Distances are tied to actual route landmarks. Positive local X is vehicle left.
 let marks={},lengths=c.getLengths(2500);
 for(let {index,name} of notes)marks[name]=lengths[Math.round(index*2500/(pts.length-1))];
 const events=[[0,marks.garage+1,-1,'Departure']];
 if(tour)events.push([marks.left-11,marks.left+17,1,'Ring entry'],[marks.right-12,marks.right+14,-1,'Ring exit']);
 if(arcs!==2)events.push([marks.enter-10,marks.enter+11,arcs===1?1:-1,'Roundabout approach']);
 events.push([marks.leave-6,marks.leave+10,1,'Roundabout exit'],[marks.bay-7,length-1.7,1,'Parking']);
 return {c,length,sample,checks,events,marks}
}
