const otherDoor=new THREE.Group();
const gold=mat(0xffba37,.74,.245),trim=mat(0xffd876,.66,.24),black=mat(0x101923,.38,.28),tire=mat(0x10141b,0,.51),windowMat=mat(0x071421,.48,.14),cyan=lit(0x44ffff),red=lit(0xff3344),amber=[lit(0x633718),lit(0x633718)];
const car=group(scene),body=group(car),wheels=[],door=group(body,0,1.77,0),visor=group(door),smile=group(body,0,.86,2.49);
body.add(otherDoor);otherDoor.position.y=1.77;
function line(p,c,r,...points){let path=new T.CatmullRomCurve3(points.map(a=>new V(...a)));return mesh(p,new T.TubeGeometry(path,32,r,8,false),c)}
function hoop(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,8,48),c,x,y,z)}
const shadowMat=new T.MeshBasicMaterial({map:paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#09131dee');g.addColorStop(.67,'#09131d86');g.addColorStop(1,'#09131d00');c.fillStyle=g;c.fillRect(0,0,128,128)}),transparent:true,depthWrite:false});
function shade(p,x,z,w,h){let o=mesh(p,new T.PlaneGeometry(w,h),shadowMat,x,.031,z);o.rotation.x=-pi/2;o.castShadow=false;return o}
shade(car,0,0,4.3,6.8);
oval(body,black,0,.426,0,1.04,.138,2.35);oval(body,gold,0,.483,0,1.12,.087,2.49);
oval(body,gold,0,.9,1.58,1.07,.46,.98);oval(body,gold,0,1,-1.56,1.1,.54,1.01);
oval(body,black,0,.85,2.168,.966,.407,.43);
line(smile,cyan,.017,[-.21,-.04,.097],[0,-.097,.103],[.21,-.04,.097])
oval(body,gold,0,.59,2.07,.92,.18,.44);
let eyes=[];
for(let j of [-1,1]){
let eye=oval(smile,cyan,j*.491,.035,.048,.137,.077,.049);eye.rotation.y=j*.31;eye.rotation.z=j*.5;eyes.push(eye);
line(body,trim,.033,[0,1.14,2.47],[.49*j,1.217,2.29],[.86*j,1.26,2.08],[1.06*j,1.12,1.62]);
line(body,amber[(j+1)/2],.058,[j*.48,1.16,-2.49],[j*.74,1.17,-2.38],[j*.94,1.18,-2.16]);
oval(body,amber[(j+1)/2],j*.88,1.083,2.225,.151,.063,.104).rotation.y=j*.48;
oval(body,red,.57*j,.96,-2.377,.36,.075,.08).rotation.y=-j*.39;
oval(body,amber[(j+1)/2],j*.93,1.02,2.15,.117,.052,.125);
oval(body,amber[(j+1)/2],j*.91,.99,-2.13,.135,.062,.126);
line(body,gold,.084,[j*.46,1.23,-1.85],[j*.64,1.44,-2.17],[j*.74,1.65,-2.34]);
line(body,trim,.047,[j*.86,1.63,-2.32],[j*1.1,1.68,-2.45],[j*1.29,1.87,-2.56]);
line(body,cyan,.015,[j*.86,1.65,-2.37],[j*1.1,1.7,-2.5],[j*1.29,1.89,-2.61]);
let panel=j===1?door:otherDoor;
oval(panel,gold,j*.915,-.91,0,.208,.403,1.39);
oval(panel,black,j*1.087,-.898,.01,.069,.251,.9).rotation.x=.12;
let badge=group(panel,j*1.161,-.88,.01);badge.rotation.y=j*pi/2;label(badge,'Z - 05',0,0,0,.59,.179,'#101d29','#61fcff');
line(panel,trim,.049,[j*1.01,-1.22,-1.22],[j*1.104,-1.202,-.52],[j*1.13,-1.15,.45],[j*1.075,-1.06,1.03]);
line(panel,cyan,.012,[j*1.03,-1.26,-1.18],[j*1.107,-1.252,-.51],[j*1.133,-1.2,.45]);
// Half canopy, swept over an arched transverse section.
let v=[],ix=[];function roof(u,t){let q=sqrt(max(0,1-u*u));return [j*1.01*q*sin(t),-.602+.672*q*cos(t),u*1.83-.08]}
for(let i=0;i<=48;i++)for(let l=0;l<=18;l++){v.push(...roof(i/24-1,l*pi/36));let n=i*19+l;if(i*l)ix.push(n-20,n-1,n,n-20,n,n-19)}
let geo=new T.BufferGeometry;geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();windowMat.side=T.DoubleSide;mesh(j===1?visor:panel,geo,windowMat);
line(panel,trim,.036,...Array.from({length:25},(_,i)=>roof(sin((i/24-.5)*pi),pi/2)));
line(panel,cyan,.014,...Array.from({length:25},(_,i)=>roof(sin((i/24-.5)*pi),.14).map((v,k)=>k===1?v+.014:v)));
line(body,cyan,.014,[0,1.15,2.49],[j*.04,1.32,1.99],[j*.064,1.4,1.62]);
for(let end of [-1,1]){
let x=j*1.12,z=end*1.69,hub=group(car,x,.484,z),roll=group(hub);wheels.push({hub,roll,end});shade(car,x,z,1.52,1.52);
oval(roll,tire,0,0,0,.475,.475,.475);
hoop(roll,black,0,0,0,.449,.031).rotation.y=pi/2;
for(let i=0;i<6;i++){let a=i*pi/3;line(roll,cyan,.013,[j*.463,.119*sin(a),.119*cos(a)],[j*.401,.26*sin(a),.26*cos(a)],[j*.276,.39*sin(a),.39*cos(a)])}
oval(roll,black,j*.462,0,0,.043,.167,.167);hoop(roll,trim,j*.474,0,0,.16,.019).rotation.y=pi/2;
hoop(hub,gold,0,0,0,.54,.068).rotation.x=pi/2;hoop(hub,cyan,0,0,0,.606,.012).rotation.x=pi/2;
let ring=hoop(hub,gold,0,.069,0,.528,.059);ring.scale.y=.874;ring.rotation.y=end===1?0:pi/2;
oval(body,gold,x*.92,1.092,z,.382,.114,.59);
oval(hub,amber[(j+1)/2],j*.555,.078,0,.067,.04,.127);
line(hub,amber[(j+1)/2],.027,[j*.45,.024,end*.4],[j*.25,.024,end*.547],[0,.024,end*.604]);
}}
oval(body,gold,0,1.64,-2.35,1.17,.062,.258);oval(body,black,0,.93,-2.48,.45,.34,.16);
let tag=group(body,0,.92,-2.644);tag.rotation.y=pi;label(tag,'Z - 05',0,0,0,.48,.149,'#0b1726','#66fffc');
line(body,black,.042,[0,1.773,-.824],[0,1.809,-.66],[0,1.824,-.49]);let sensor=group(body,0,1.807,-.666);cyl(sensor,trim,0,0,0,.19,.056);cyl(sensor,black,0,.068,0,.165,.081);cyl(sensor,trim,0,.117,0,.16,.02);oval(sensor,cyan,0,.065,.166,.044,.021,.011)
for(let j of [-1,1]){
let seat=group(body,j*.406,-.052,-.055);seat.scale.x=.795;
box(seat,0xa56943,0,.97,-.56,.92,.83,.16).rotation.x=-.21;
oval(seat,tire,0,1.375,-.651,.266,.143,.111);
for(let j of [-1,1]){oval(seat,0xa56943,j*.42,.81,-.16,.086,.141,.39);line(seat,trim,.027,[j*.419,.876,.16],[j*.438,.936,-.18],[j*.411,.882,-.46])}
oval(seat,0xa56943,0,.649,-.09,.493,.085,.438);
}
box(body,ink,0,.903,.866,1.22,.273,.282);box(body,cyan,0,1.046,.813,.86,.012,.048);
// Articulated passenger
let man=group(car),torso=group(man),head=group(torso,0,.83,.035),limbs=[];
const skin=0xb9714c,hair=0x281d21,jacket=0x254478,pants=0x243148;
oval(torso,jacket,0,.351,0,.269,.383,.168);box(torso,jacket,0,.24,0,.459,.44,.28);
box(torso,white,0,.397,.154,.082,.481,.028);cyl(torso,skin,0,.622,0,.082,.18);
oval(head,skin,0,0,0,.151,.204,.153);oval(head,hair,0,.113,-.024,.166,.13,.174);oval(head,hair,-.051,.174,.041,.147,.078,.131).rotation.z=.28;
oval(head,skin,0,-.03,.153,.026,.034,.025);const lips=oval(head,0x582632,0,-.084,.142,.046,.006,.012);
for(let j of [-1,1]){oval(head,skin,j*.145,0,0,.031,.053,.032);oval(head,hair,j*.058,.008,.141,.014,.019,.01);box(head,hair,j*.057,.048,.14,.049,.011,.014);
let arm=group(torso,j*.271,.516,0),fore=group(arm,0,-.304,0),leg=group(man,j*.126,0,0),shin=group(leg,0,-.42,0);
oval(arm,jacket,0,-.14,0,.093,.21,.099);cyl(fore,jacket,0,-.117,0,.075,.265);oval(fore,skin,0,-.299,0,.067,.096,.073);
cyl(leg,pants,0,-.2,0,.104,.441);oval(shin,pants,0,0,0,.105,.115,.107);cyl(shin,pants,0,-.183,0,.088,.396);oval(shin,white,0,-.397,.047,.102,.075,.173);
limbs.push({arm,fore,leg,shin,j})}

const traffic=[];
for(let i=0;i<24;i++){
 let auto=group(scene),c=[0xe7e2d1,0x345582,0x269599,0xb84339,0x334050,0xe8ab46,0x779ebd,0x6f597c][i%8];traffic.push({auto});
 box(auto,c,0,.61,0,1.84,.61,4.06);let tail=i%3===0?.44:0;
 box(auto,glass,0,1.08,-.18-tail/2,1.67,.67,2.59+tail);box(auto,c,0,1.46,-.18-tail/2,1.74,.13,2.6+tail);
 box(auto,ink,0,.66,2.041,.67,.2,.03);box(auto,white,0,.62,-2.04,.45,.15,.032);
 for(let d of [-1,1]){box(auto,c,d*.94,1.09,.73,.21,.13,.22);box(auto,ink,d*.83,1.17,-1.33-tail,.077,.57,.126)}
 for(let j of [-1,1]){box(auto,ink,0,.42,j*2,1.88,.15,.18);box(auto,c,j*.84,1.12,-.15,.05,.62,.15);
 box(auto,lit(0xfff6c6),j*.6,.76,2.04,.44,.145,.045);box(auto,0xba2c2c,j*.6,.76,-2.04,.42,.14,.04);
 for(let z of [-1.32,1.32]){cyl(auto,tire,j*.9,.36,z,.354,.2).rotation.z=pi/2;cyl(auto,white,j*.91,.36,z,.19,.206).rotation.z=pi/2}}
 shade(auto,0,0,3.6,5.9)
}
let holo=group(body,0,1.233,.72);holo.rotation.y=pi;label(holo,'AUTO   /   Z-05',0,0,0,.68,.16,'#173243','#76fff2');
for(let i=0;i<4;i++){
 let parked=traffic[20+i].auto;
 parked.position.copy(rot(i,-7.8,107));parked.rotation.y=i*q;
 for(let j=0;j<4;j++){
 let person=group(scene),color=[0x149c94,0xce6943,0xffca41,0x585eaa][j];
 oval(person,color,0,1.16,0,.256,.395,.188);oval(person,skin,0,1.692,0,.155,.21,.164);oval(person,hair,0,1.81,-.023,.166,.133,.172);
 let legs=[];for(let a of [-1,1]){let leg=group(person,a*.112,.89,0);legs.push(leg);cyl(leg,pants,0,-.42,0,.092,.83);oval(leg,white,0,-.816,.05,.109,.081,.148);cyl(person,color,a*.259,1.1,0,.073,.49)}
 peds.push({person,legs,i,j})
 }
}
