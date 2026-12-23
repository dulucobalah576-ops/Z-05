const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M5 21V3H16V21M16 10H21V21H3M9 7H12M9 11H12M9 15H12','M4 12V21H20V12M2 9L5 4H19L22 9Q22 14 17 11Q12 14 7 11Q2 14 2 9M9 21V16H15V21','M5 8H19L21 21H3ZM9 10V6A3 3 0 0 1 15 6V10','M20 9A8.5 8.5 0 1 0 20 15M20 4V9H15M9 15L11 10L16 8L14 13Z','M3 8H7L12 4V20L7 16H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19','M3 8H7L12 4V20L7 16H3ZM16 9L22 15M16 15L22 9','M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13','M8 5V19M16 5V19','M6 4L19 12L6 20Z','M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'];
const icon=i=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>';
function btn(parent,i,name,action,label=''){let b=document.createElement('button');b.title=name;b.ariaLabel=name;b.innerHTML=icon(i)+label;b.onclick=action;parent.append(b);return b}
let s=0,here=0,dest=0,endS=s,phase='idle',elapsed=0,time=0,speed=0,paused=false,muted=false,mode=0,turn=0,brake=false,blink=false,nextLight=0,wait=0,angle=1.02,pitch=.245,radius=7.4,manual=false;
let dock=stops.concat(["Return Home","Pick Me Up"]).map((n,i)=>btn($(i>4?"service":"dock"),i>4?i===5?0:4:i,n,()=>start(i),n)),controls=document.querySelector('.controls');
let soundBtn=btn(controls,5,'Toggle sound',()=>{initAudio();muted=!muted;if(muted)stopSpoken();soundBtn.innerHTML=icon(muted?6:5)}),
camBtn=btn(controls,7,'Cycle camera · C',()=>{mode=(mode+1)%3;manual=false}),
pauseBtn=btn(controls,8,'Pause or resume · Space',()=>{paused=!paused;if(ac)ac[paused?"suspend":"resume"]();window.speechSynthesis?.[paused?"pause":"resume"]();pauseBtn.innerHTML=icon(paused?9:8);pauseBtn.classList.toggle('active',paused)});
btn(controls,10,'Fullscreen',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()?.catch(()=>{}));
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();pauseBtn.click()}if(e.code==='KeyC')camBtn.click();if(e.code==='KeyM')soundBtn.click();if(+e.key>=1&&+e.key<=5)dock[+e.key-1].click()}
let pointers=new Map,world=$('world');world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)};
world.onpointermove=e=>{if(!pointers.has(e.pointerId))return;manual=true;let p=pointers.get(e.pointerId);if(pointers.size===1){angle-=(e.clientX-p.clientX)*.006;pitch=clamp(pitch+(e.clientY-p.clientY)*.005,.075,1.39)}else{let q=[...pointers.values()].find(t=>t!==p),d=t=>Math.hypot(q.clientX-t.clientX,q.clientY-t.clientY);radius=clamp(radius+(d(p)-d(e))*.025,4.4,17)}pointers.set(e.pointerId,e)};
world.onpointercancel=world.onpointerup=e=>pointers.delete(e.pointerId);world.onwheel=e=>{manual=true;radius=clamp(radius+e.deltaY*.007,4.4,17)};
let ac,master,voices=[];
function initAudio(){if(ac){ac.resume();return}ac=new AudioContext;master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
for(let i=0;i<5;i++){let osc=ac.createOscillator(),g=ac.createGain();osc.type=i===1?'triangle':'sine';osc.connect(g).connect(master);osc.start();voices.push([osc,g])}}
function beep(a,b,len,vol=.09,type='sine'){if(!ac||muted||paused)return;let t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.022);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(master);o.start();o.stop(t+len+.03)}
function audio(){if(!ac)return;let t=ac.currentTime,k=speed/11,f=54+110*k+1.1*sin(time*6),motor=phase==='drive'||phase==='light'||phase==='close';master.gain.setTargetAtTime(muted||paused?0:.61,t,.04);voices.forEach(([o,g],i)=>{o.frequency.setTargetAtTime(f*[1,2.02,4.01,6.05,9.03][i],t,.052);g.gain.setTargetAtTime(motor?[.16,.085,.034+k*.043,.019,.011*k][i]:0,t,.13)})}
const requests=['Take me home, please.','Please take me to the office.','Take me to the mini market, please.','Let’s go to the mall.','Let’s take a tour around the city.'];
const responses=['Heading home.','Office route confirmed.','Next stop, the mini market.','On our way to the mall.','Starting the scenic route.'];
let route=null,owner=0,atBuilding=false,empty=false,open=0,inside=0,pass=0,spoken='',speechEnd=0,utter=null,waiting=false;
const pos=d=>route?route.sample(d):rot(here,8,107),yaw=d=>{if(!route)return here*q;let delta=pos(d+.85).sub(pos(d-.85));return Math.atan2(delta.x,delta.z)};
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
let playing=null,generation=0;
function stopSpoken(){generation++;utter=null;if(playing)playing.stop();playing=null;window.speechSynthesis?.cancel()}
async function offline(line,human){
 let ticket=generation;
 let buffer=await ac.decodeAudioData(offlineVoice(line.replaceAll("’","'"),human));
 if(ticket!==generation||muted)return;
 playing=ac.createBufferSource();playing.buffer=buffer;
 let gain=ac.createGain();gain.gain.value=.82;playing.connect(gain).connect(master);playing.start();
}
function talk(line,human=false){
 spoken=line;$('service').style.visibility='hidden';speechEnd=time+3.05;$('dialog').innerHTML='<b>'+(human?'Evan':'Z-05')+'</b> '+line;
 stopSpoken();
 if(muted)return;
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return offline(line,human);
 const synth=window.speechSynthesis;synth.cancel();utter=new SpeechSynthesisUtterance(line);utter.lang='en-US';
 let list=synth.getVoices().filter(v=>/^en/i.test(v.lang));
 let match=list.find(v=>(human?/david|guy|daniel|james|mark|alex|ryan/i:/zira|aria|jenny|samantha|hazel/i).test(v.name))||list[human?0:1]||list[0];if(!match)return offline(line,human);
 utter.voice=match;const current=utter;
 utter.onerror=()=>{if(current===utter&&!muted&&spoken===line)offline(line,human)};
 utter.pitch=human?.84:1.16;utter.rate=1.05;synth.speak(utter)
}
function controlsState(){
 let away=here!==owner,idle=phase==='idle';
 dock.forEach((b,i)=>{b.disabled=!idle||i===here||away&&i<5;b.classList.toggle('selected',i===(idle?here:dest));if(i>=5)b.style.display=idle&&(i===5?!away&&here!==0:away)?'flex':'none'});
 $('waitHere').style.display=idle&&here!==0&&!away&&!waiting?'flex':'none';
 $('tip').style.display=idle&&here===0&&!away&&innerWidth>670?'block':'none'
}
$('waitHere').onclick=()=>{waiting=true;controlsState();talk('I’ll wait here.');$('tip').style.display='none'};
function change(p){
 phase=p;elapsed=0;
 if(p==='request'){
   focus.set(4.15,1.674,0);angle=-1.23;radius=1.38*max(1,1.05/camera.aspect);pitch=.055;talk(requests[dest],true)
 }
 if(p==='reply')talk(responses[dest]);
 if(p==='release'){manual=false;mode=0;talk('We have arrived at '+['home','the office','the mini market','the mall'][here]+'.')}
 if(p==='open'||p==='release'){beep(267,1250,1.43,.11,'triangle');beep(122,300,1.2)}
 if(p==='close'||p==='seal')beep(964,145,1.48,.145,'triangle');
 if(p==='drive')beep(132,623,.81);
 if(p==='idle'){beep(660,990,.51);controlsState()}
}
function start(i){
 if(phase!=='idle'||i===here||dock[i].disabled)return;
 if(paused)pauseBtn.click();initAudio();mode=0;manual=false;waiting=false;empty=i>=5;dest=i===5?0:i===6?owner:i;
 route=itinerary(here,dest===4?here:dest,dest===4);s=0;endS=route.length;pass=0;nextLight=route.checks[0].d;
 if(empty){talk(i===5?'Returning home.':'Coming to pick you up.');change('drive')}
 else change(atBuilding?'emerge':'request');controlsState()
}
controlsState();
// Twelve vehicles on the outer boulevard and two on each district street.
// Pre-sample each lane at 25 cm intervals so traffic need not rebuild curves.
let flashStart=0;
function lane(points,street){
 let curve=path(points,true);curve.arcLengthDivisions=2000;
 let length=curve.getLength(),n=Math.ceil(length*4),nodes=curve.getSpacedPoints(n);
 let stops=[];
 function gate(k,sign,p){
  let best=Infinity,d=0;
  nodes.forEach((x,i)=>{let diff=p.distanceToSquared(x);if(diff<best){d=i*length/n;best=diff}});
  stops.push({k,sign,d})
 }
 if(street<0){for(let k=0;k<4;k++)gate(k,0,rot(k,-12,65.5))}
 else for(let j of [-1,1])gate(street,j,radial(street,68-12*j,j*2.48));
 return {street,n,length,nodes,stops}
}
const ringLane=lane(Array.from({length:300},(_,i)=>{let a=i*pi/150;return polar(a,65.51+5*sin(2*a)**2)}),-1);
const districtLanes=[0,1,2,3].map(k=>{
 let nodes=[];
 for(let z=24;z<=108;z+=2)nodes.push(radial(k,z,2.48));
 for(let i=1;i<12;i++)nodes.push(rot(k,2.48*cos(pi*i/12),108+3.6*sin(pi*i/12)));
 for(let z=108;z>=24;z-=2)nodes.push(radial(k,z,-2.48));
 for(let i=1;i<12;i++)nodes.push(rot(k,-2.48*cos(pi*i/12),24-3.6*sin(pi*i/12)));
 return lane(nodes,k)
});
function locate(v){
 let {nodes,n,length}=v.lane,t=mod(v.d,length)*n/length,i=Math.floor(t);
 v.p.lerpVectors(nodes[i],nodes[i+1],t-i);
 let b=nodes[(i+2)%n],a=nodes[(i+n-1)%n];v.heading=Math.atan2(b.x-a.x,b.z-a.z)
}
const moving=traffic.slice(0,20);
moving.forEach((v,i)=>{
 let ring=i<12,k=(i-12)%4;v.lane=ring?ringLane:districtLanes[k];
 v.d=v.lane.length*(ring?(i+.32)/12:((i-12)/8+.048));
 v.p=new V();v.speed=6;locate(v)
});
const priority=districtLanes.map(()=>({avenue:false,ring:true}));
function robotGap(){
 let nearest=100;
 if(!route)return nearest;
 // Look along the actual spline so the opposite lane stays free on S curves.
 for(let d=0;d<=24;d+=1.25){
  let p=pos(s+d);
  for(let v of moving)if(p.distanceToSquared(v.p)<13.7){
   let gap=d-4.4;
   if(gap<0&&v.p.distanceToSquared(pos(s+2))>v.p.distanceToSquared(pos(s-2)))continue;
   nearest=min(nearest,gap)
  }
  if(nearest<90)break
 }
 return nearest
}
function updateTraffic(dt){
 let robot=pos(s),near=route?.checks[pass],last=route?.checks[pass-1];
 for(let k=0;k<4;k++){
  let c=priority[k],cycle=mod(time+4.6*k,22);
  c.avenue=cycle<8;c.ring=cycle>11&&cycle<19;
  if(near?.k===k&&near.d-s<41){
    c.avenue=phase==='light'&&wait<.78;
    c.ring=phase!=='light'||wait>3.65
  }else if(last?.k===k&&s-last.d<25){
    c.avenue=true;c.ring=false
  }else if(route&&dest===4&&pass===1&&robot.distanceToSquared(rot(k,0,68))<38**2){
    c.avenue=false;c.ring=k!==mod(here+1,4)
  }
 }
 // Vehicles already inside the junction clear it before the next stream starts.
 for(let v of moving){
  for(let stop of v.lane.stops){
   let progress=mod(v.d-stop.d,v.lane.length);
   if(progress>.05&&progress<22){
     let c=priority[stop.k];
     if(v.lane.street<0)c.avenue=false;else c.ring=false
   }
  }
 }
 for(let v of moving){
  let {lane,d,p}=v,ring=lane.street<0;
  let gap=100,cruise=ring?9.4:8.15;
  if(!ring&&(p.length()<29||p.length()>102))cruise=3.72;
  for(let gate of lane.stops){
    let ahead=mod(gate.d-d+.05,lane.length)-.05;
    if(ahead<28&&!priority[gate.k][ring?'ring':'avenue'])gap=min(gap,ahead);
  }
  for(let o of moving)if(v!==o&&o.lane===lane)gap=min(gap,mod(o.d-d,lane.length)-6.35);
  if(p.distanceToSquared(robot)<24*24){
   for(let m=0;m<22;m+=1){
    let node=lane.nodes[Math.floor(mod(d+m,lane.length)*lane.n/lane.length)];
    if(node.distanceToSquared(robot)<13.7){
     if(m>0)gap=min(gap,m-3.3);
     break
    }
   }
  }
  let wanted=min(cruise,sqrt(7*max(0,gap)),max(0,gap*1.8));
  v.speed+=clamp(wanted-v.speed,-4.7*dt,2.6*dt);
  v.d+=min(max(0,gap),v.speed*dt);locate(v)
 }
}
function tick(dt){
 time+=dt;elapsed+=dt;let old=s;
 updateTraffic(dt);
 if(spoken&&time>speechEnd){spoken='';$('dialog').textContent='';$('service').style.visibility='visible'}
 if(phase==='drive'){
 let limit=min(nextLight,endS),left=limit-s,bend=abs(delta(yaw(s),yaw(s+8)));
 let target=min(s<21||endS-s<16?4.1:12.7,12.8/(1+1.34*bend),sqrt(max(0,left*6.1)));
 let gap=robotGap();
 target=min(target,sqrt(max(0,5.8*gap)),max(0,gap*1.15));
 speed+=clamp(target-speed,-5*dt,2.7*dt);s+=min(left,speed*dt,max(0,gap));
 if(gap<.1)speed=0;
 if(limit!==endS&&left<17&&gap<.52&&speed<.4){speed=0;wait=3.95;change('light')}else
 if(limit-s<.009){s=limit;speed=0;
 if(limit===endS){here=dest===4?here:dest;route=null;s=endS=0;
 if(empty){talk(here===owner?'Your ride is ready.':'Parked at home.');change('idle')}
 else{owner=here;change('release')}}
 else{wait=3.95;change('light')}}
 }else if(phase==='light'){if(wait>.78||priority[route.checks[pass].k].avenue)wait-=dt;if(wait<=0){nextLight=route.checks[++pass]?.d??Infinity;change('drive')}}
 else if(phase!=='idle'){
 let flow={emerge:[3.2,'request'],request:[3.24,'reply'],reply:[2.52,'open'],open:[1.56,'board'],board:[4.2,'close'],close:[1.56,'drive'],release:[1.62,'exit'],exit:[4.2,'seal'],seal:[1.49,'walk'],walk:[4.05,'idle']};
 let [length,next]=flow[phase],u=clamp(elapsed/length);
 if(phase==='open'||phase==='release')open=ease(u);
 if(phase==='close'||phase==='seal')open=1-ease(u);
 if(phase==='board'||phase==='exit')inside=phase==='board'?u:1-u;
 if(u>=1){if(phase==='walk')atBuilding=true;if(phase==='emerge')atBuilding=false;if(phase==='seal'||phase==='close')beep(120,51,.25,.19);change(next)}
 }
 let road=phase==='drive'||phase==='light';
 let intent=road&&route.events.find(([begin,end])=>s>=begin&&s<end);
 let side=intent?intent[2]:0;
 if(turn!==side){turn=side;flashStart=time;blink=false}
 let flash=turn!==0&&mod(time-flashStart,.76)<.38;
 if(flash&&!blink)beep(1060,510,.09,.074);blink=flash;
 brake=phase==='light'||phase==='release'||road&&min(nextLight,endS)-s<speed**2/6+.9;
 if(s>old)for(let w of wheels)w.roll.rotation.x+=(s-old)/.478
}
let smooth=1,focus=new V(.7,0,0),sunOffset=new V(24,45,19);
function pose(){
 let f={a:yaw(s)};car.position.copy(pos(s));car.rotation.y=f.a;
 let bend=clamp(delta(yaw(s-2),yaw(s+2))*.77,-.53,.53);
 body.rotation.z=bend*speed*.015;body.rotation.x=.009*sin(s*.75)*speed/11;body.position.y=.007*sin(s*2)*speed/10;
 for(let w of wheels)w.hub.rotation.y=w.end>0?bend:0;
 red.color.set(brake?0xff1726:0x982322);amber.forEach((m,i)=>m.color.set(blink&&turn===i*2-1?0xffb014:0x573114));
sensor.rotation.y=time*2.8;eyes.forEach(e=>e.scale.y=.077*(.09+.91*clamp(abs(mod(time,4.5)-2)/.135)));
door.rotation.z=open*1.58;visor.rotation.z=-.13*sin(open*pi);
 otherDoor.rotation.z=-1.56*open;
 let walking=phase==='walk'||phase==='emerge',out=phase==='exit'||phase==='seal'||phase==='walk',travel=phase==='emerge'?1-clamp(elapsed/3.2):phase==='walk'?clamp(elapsed/4.05):0;
 let step=ease(inside/.58),sit=ease((inside-.56)/.44),duck=sin(pi*sit),walk=walking?sin(travel*pi*10)*sin(pi*travel)**.35:sin(step*6*pi)*sin(step*pi);
 man.visible=walking||!atBuilding&&!empty;
 man.position.set(4.15+6.15*travel-2.74*step-1.005*sit,.94+.043*abs(walk)-.226*sit-.091*duck,.025-.16*sit);
 man.rotation.y=(out?1:-1)*q*(1-ease((inside-.4)/.44));man.scale.setScalar(1-.065*sit);
 torso.rotation.x=.04+.69*duck-.27*sit;torso.rotation.z=.112*duck;head.rotation.y=.14*sin(time*1.4);head.rotation.x=.041+.065*sin(time*1.25);
 lips.scale.y=.005+(phase==='request'&&elapsed<2.48?.022*abs(sin(elapsed*17)*cos(elapsed*6)):0);
for(let {arm,fore,leg,shin,j} of limbs){arm.rotation.x=.51*walk*j-.36*sit;fore.rotation.x=-.23-.84*sit;let lift=ease((inside-.55-(j+1)*.039)/.26);
leg.rotation.x=-.65*walk*j-1.61*lift-.39*sin(lift*pi);shin.rotation.x=.56*max(0,j*walk)+.57*lift+.54*sin(lift*pi)}
 for(let {slide,k,j} of doors)slide.position.x=j*(.69+(k===here&&walking?1.38*ease((travel-.26)/.28)*(1-ease((travel-.88)/.12)):0));
 let active=route?.checks[pass];
 for(let {k,j,lenses} of lights){
 let redLight=!priority[k].avenue;
 lenses.forEach((l,i)=>l.material.color.set(i===0&&redLight?0xff192a:i===2&&!redLight?0x22ff91:0x192634))
 }
 art.rotation.y=time*.46;
 let attr=pointGeo.attributes.position;drops.forEach((c,i)=>{for(let j=0;j<14;j++){let p=c.getPoint(mod(time*.61+i*.11+j/14,1));attr.setXYZ(i*14+j,p.x+.093*sin(j),p.y+.072,p.z+.085*cos(j))}});attr.needsUpdate=true;
 for(let {person,legs,i,j} of peds){let a=time*.147+i+j*2.5,z=83.6+8*sin(a),x=shift(i,z)+(j%2?1:-1)*(6.27+.33*(j%3));person.position.copy(rot(i,x,z));person.rotation.y=i*q+(cos(a)>0?0:pi);legs[0].rotation.x=.42*sin(time*6+j);legs[1].rotation.x=-legs[0].rotation.x}
 for(let v of moving){v.auto.position.copy(v.p);v.auto.rotation.y=v.heading}
 let drive=phase==='drive'||phase==='light',portrait=max(1,1.05/camera.aspect);
 let aim=drive?pi-.21:.81,zoom=drive?10.65:8.16,elev=drive?.222:.228,fx=drive?0:.67,fy=drive?1.55:1.09,fz=drive?.78:0;
 let r=car.position.length();
 if(drive&&r<24){zoom=11.7;elev=.31;fy=2.0}
 if(drive&&endS-s<17){aim=pi+.74;zoom=9.7;elev=.31;fy=1.84}
 if(phase==='release')aim=3.88-3.07*ease(elapsed/1.62);
 if(phase==='request'){aim=-1.23;fx=4.15;fy=1.674;fz=0;zoom=1.38;elev=.055}
 if(walking){aim=out?-1.29:-.84;fx=man.position.x;fy=1.34;fz=0;zoom=4.76;elev=.146}
 if(phase==='idle'&&atBuilding&&here===owner&&elapsed<2.1){
 let reset=ease(elapsed/2.1);aim=mix(-1.29,.81,reset);fx=mix(7.8,.67,reset);zoom=mix(5.1,8.16,reset)
}
 if(mode===1)aim=.64;if(mode===2)aim=pi;
 if(!manual){let k=phase==='request'?min(1,3*smooth):smooth;
 angle+=delta(angle,aim)*k;pitch=mix(pitch,mode===2?.98:elev,k);radius=mix(radius,(mode===2?17:zoom)*portrait,k)}
 let user=manual||mode;
 focus.x=mix(focus.x,user?0:fx,smooth*1.3>1?1:smooth*1.3);focus.y=mix(focus.y,user?1.28:fy,smooth);focus.z=mix(focus.z,user?0:fz,smooth);
 let center=focus.clone().applyAxisAngle(up,f.a).add(car.position);
 camera.position.set(sin(f.a+angle)*cos(pitch),sin(pitch),cos(f.a+angle)*cos(pitch)).multiplyScalar(radius).add(center);
if(drive&&!manual&&mode===0&&r<30){
 let blend=ease((30-r)/13),radial=car.position.clone().normalize(),tangent=new V(-radial.z,0,radial.x);
 let eye=radial.clone().multiplyScalar(28).addScaledVector(tangent,-6);eye.y=8.7;
 let target=radial.multiplyScalar(10.3);target.y=2.1;
 camera.position.lerp(eye,blend);center.lerp(target,blend);
 if(car.position.dot(pos(s+1).sub(car.position))>0){
   camera.position.y+=sin(blend*pi)*6.4;center.y-=sin(blend*pi)*.95
 }
}
camera.lookAt(center);dome.position.copy(camera.position);sun.position.copy(car.position).add(sunOffset);sun.target.position.copy(car.position);
}
const ctx=$('map').getContext('2d'),mp=p=>[160+p.x*1.17,160-p.z*1.17];
function hud(){
 $('speed').textContent=String(Math.round(speed*3.6)).padStart(2,'0');$('gear').textContent=turn&&blink?turn>0?'← L':'R →':phase==='drive'||phase==='light'?'D':'P';
 $('state').textContent=paused?'Paused':({idle:here!==owner?'Ready for pickup':waiting?'Waiting at '+stops[here]:'At '+stops[here],emerge:'Walking to Z-05',request:'Voice command',reply:'Route confirmed',open:'Opening doors',board:'Boarding',close:'Securing cabin',drive:endS-s<17?'Parking':car.position.length()<23?'Fountain Plaza':empty?'Autopilot · '+stops[dest]:dest===4?'City Tour':'To '+stops[dest],light:wait>.78?'Red light · Waiting':'Green light',release:'Parked · '+stops[here],exit:'Stepping out',seal:'Closing doors',walk:'Entering '+stops[here]})[phase];
 $('dist').textContent=endS>s?Math.ceil(endS-s)+' m':'';$('dot').style.background=phase==='light'&&wait>.78?'#ff5360':'#66efca';
 let c=ctx;c.clearRect(0,0,320,320);c.lineCap='round';c.lineJoin='round';
 function trace(pts,color,w){c.beginPath();for(let p of pts)c.lineTo(...mp(p));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 roads.forEach(pts=>trace(pts,'#536c7c',9));if(route)trace(Array.from({length:201},(_,i)=>pos(mix(s,endS,i/200))),'#ffcc4b',7);
 function point(p,r,color){c.beginPath();c.arc(...mp(p),r,0,2*pi);c.fillStyle=color;c.fill()}
 for(let i=0;i<4;i++)point(rot(i,8,107),7,'white');point(car.position,13,'#162539');point(car.position,8,'#59fff6')
}
let last=performance.now();
function frame(now){let dt=min(.12,(now-last)/1000);last=now;if(!paused){smooth=1-Math.exp(-dt*3);for(let n=0;n<6;n++)tick(dt/6)}else smooth=0;pose();hud();audio();renderer.render(scene,camera);requestAnimationFrame(frame)}requestAnimationFrame(frame)
