(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const ui={menu:document.getElementById('menu'),play:document.getElementById('playBtn'),money:document.getElementById('money'),wanted:document.getElementById('wanted'),health:document.getElementById('health'),prompt:document.getElementById('carPrompt'),missionTitle:document.getElementById('missionTitle'),missionText:document.getElementById('missionText')};
let W=0,H=0,DPR=1,last=0,running=false;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();

const world={w:2600,h:1800};
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLower===undefined&&e.key==='e')keys.e=true;if(e.key.toLowerCase()==='e')enterCar();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

const player={x:1300,y:900,r:13,a:0,health:100,inCar:false,speed:0,money:14250,wanted:0,wantedTime:0};
const cars=[];
const colors=['#ffad1f','#31b5d8','#e9eaed','#ea4b67','#70b77b','#7c64d9'];
function spawnCar(x,y,a,c){cars.push({x,y,a,speed:0,w:54,h:29,occupied:false,color:c||colors[Math.random()*colors.length|0],dir:Math.random()<.5?-1:1})}
[[420,260,0],[650,920,1.57],[900,670,0],[1250,320,1.57],[1580,920,0],[1910,590,1.57],[2200,1320,0],[820,1510,1.57],[2050,260,0],[420,1320,1.57]].forEach(c=>spawnCar(...c));

const peds=[];
for(let i=0;i<28;i++)peds.push({x:180+Math.random()*2240,y:180+Math.random()*1440,a:Math.random()*6.28,spd:12+Math.random()*18,t:Math.random()*5,color:['#d6a6a0','#9fc8c5','#f2bf63','#b39ddb','#b9c1ca'][i%5]});
const shots=[],particles=[];
const mission={stage:0,points:[{x:2160,y:260,r:48},{x:430,y:1520,r:48},{x:1300,y:900,r:48}],done:false};

function enterCar(){
 if(player.inCar){player.inCar=false;player.x+=Math.cos(player.a)*45;player.y+=Math.sin(player.a)*45;return}
 let best=null,dist=70;
 for(const c of cars){const d=Math.hypot(c.x-player.x,c.y-player.y);if(d<dist){dist=d;best=c}}
 if(best){player.inCar=true;player.car=best;best.occupied=true}
}
document.getElementById('enterBtn').addEventListener('pointerdown',e=>{e.preventPreventDefault?.();enterCar()});

const joy=document.getElementById('joystick'),stick=document.getElementById('stick');let joyId=null,joyX=0,joyY=0;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);moveJoy(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveJoy(e)});
joy.addEventListener('pointerup',()=>{joyId=null;joyX=0;joyY=0;stick.style.transform='translate(0,0)'});
function moveJoy(e){const r=joy.getBoundingClientRect(),x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2),l=Math.hypot(x,y),m=38,xs=l?x/l*Math.min(m,l):0,ys=l?y/l*Math.min(m,l):0;joyX=xs/m;joyY=ys/m;stick.style.transform=`translate(${xs}px,${ys}px)`}

function shoot(){
 const a=player.a;if(!player.inCar && !shootCooldown){player.a=a}
 shootCooldown=0.18;
 shots.push({x:player.x+Math.cos(a)*20,y:player.y+Math.sin(a)*20,vx:Math.cos(a)*680,vy:Math.sin(a)*680,life:.8});
 for(let i=0;i<5;i++)particles.push({x:player.x+Math.cos(a)*18,y:player.y+Math.sin(a)*18,vx:(Math.random()-.5)*120,vx2:0,vy:(Math.random()-.5)*120,life:.35,color:'#ffd65a'});
 player.wanted=Math.min(5,player.wanted+.7);player.wantedTime=14;
}
let shootCooldown=0;document.getElementById('shootBtn').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&running)shoot()});

ui.play.onclick=()=>{ui.menu.style.display='none';running=true;last=performance.now();requestAnimationFrame(loop)};

function collides(x,y,r=14){
 if(x<r||y<r||x>world.w-r||y>world.h-r)return true;
 // Buildings occupy distinct blocks; roads are the grid gaps.
 for(const b of buildings)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return true;
 return false;
}

const buildings=[];
function building(x,y,w,h,color='#26343d',accent='#384850'){buildings.push({x,y,w,h,color,accent})}
// irregular city blocks
building(100,90,240,120,'#354750','#496069');building(440,90,310,120,'#2b3d46','#4a5d65');building(850,90,220,120,'#3b3432','#625047');building(1180,90,260,120,'#253941','#40545d');building(1550,90,340,120,'#374b46','#53675f');building(2000,90,280,120,'#443746','#68566a');
building(100,340,220,230,'#303e44','#4b6067');building(470,360,240,210,'#3d4542','#59645e');building(850,350,270,220,'#3a3538','#5c5357');building(1230,350,260,220,'#2d4048','#52666e');building(1610,350,270,220,'#374648','#596c6d');building(2010,340,270,230,'#413845','#66596a');
building(100,690,240,220,'#3e3a32','#62604d');building(470,700,250,210,'#2c4145','#4a6063');building(860,700,220,210,'#43383b','#654b53');building(1220,700,280,210,'#31444a','#50636a');building(1600,690,250,220,'#353f43','#536064');building(2000,690,280,220,'#3d4448','#5d686c');
building(100,1040,220,240,'#344247','#53656a');building(450,1040,270,240,'#423e38','#655f55');building(850,1040,250,240,'#314039','#506158');building(1210,1040,280,240,'#3b3d45','#5c5d69');building(1620,1040,240,240,'#30454d','#50666f');building(2010,1040,270,240,'#473842','#695864');
building(100,1400,240,180,'#3b4140','#5d6563');building(450,1400,270,180,'#313e48','#4e606d');building(860,1400,230,180,'#3b4643','#5a6763');building(1210,1400,280,180,'#42413a','#646159');building(1610,1400,240,180,'#303e45','#506068');building(2010,1400,280,180,'#41464c','#5e666d');

function update(dt){
 if(shootCooldown>0)shootCooldown-=dt;
 let mx=0,my=0;if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
 mx+=joyX;my+=joyY;
 if(player.inCar){const c=player.car;const up=keys.w||keys.arrowup||joyY<-.15,down=keys.s||keys.arrowdown||joyY>.15,left=keys.a||keys.arrowleft||joyX<-.15,right=keys.d||keys.arrowright||joyX>.15;
  if(up)c.speed+=260*dt;if(down)c.speed-=180*dt;c.speed*=Math.pow(.985,dt*60);c.speed=Math.max(-150,Math.min(300,c.speed));
  if(Math.abs(c.speed)>8){if(left)c.a-=2.2*dt*(c.speed>=0?1:-1);if(right)c.a+=2.2*dt*(c.speed>=0?1:-1)}
  const nx=c.x+Math.cos(c.a)*c.speed*dt,ny=c.y+Math.sin(c.a)*c.speed*dt;if(!collides(nx,ny,24)){c.x=nx;c.y=ny}else{c.speed*=-.25}
  c.x=Math.max(25,Math.min(world.w-25,c.x));c.y=Math.max(25,Math.min(world.h-25,c.y));player.x=c.x;player.y=c.y;player.a=c.a;
 }else{const l=Math.hypot(mx,my);if(l>.1){mx/=l;my/=l;player.a=Math.atan2(my,mx);const nx=player.x+mx*145*dt,ny=player.y+my*145*dt;if(!collides(nx,player.y))player.x=nx;if(!collides(player.x,ny))player.y=ny}}

 for(const c of cars){if(c!==player.car&&!c.occupied){c.x+=Math.cos(c.a)*38*c.dir*dt;c.y+=Math.sin(c.a)*38*c.dir*dt;if(c.x<30||c.x>world.w-30||c.y<30||c.y>world.h-30)c.dir*=-1}}
 for(const p of peds){p.t-=dt;if(p.t<0){p.t=1+Math.random()*4;p.a+=-1+Math.random()*2}const nx=p.x+Math.cos(p.a)*p.spd*dt,ny=p.y+Math.sin(p.a)*p.spd*dt;if(!collides(nx,ny,8)){p.x=nx;p.y=ny}else p.a+=Math.PI*.7}

 for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(collides(s.x,s.y,2)||s.life<0)shots.splice(i,1);else for(let j=peds.length-1;j>=0;j--){if(Math.hypot(peds[j].x-s.x,peds[j].y-s.y)<15){peds.splice(j,1);shots.splice(i,1);player.money+=125;player.wanted=Math.min(5,player.wanted+1);player.wantedTime=18;break}}}
 for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<0)particles.splice(i,1)}
 if(player.wantedTime>0){player.wantedTime-=dt;if(player.wantedTime<=0)player.wanted=Math.max(0,player.wanted-.25)}

 const mp=mission.points[mission.stage];if(mp&&Math.hypot(player.x-mp.x,player.y-mp.y)<mp.r){if(mission.stage===0){player.money+=2500;mission.stage=1;ui.missionTitle.textContent='Гонка по району';ui.missionText.textContent='Забери вантаж у східному кварталі'}else if(mission.stage===1){player.money+=3500;mission.stage=2;ui.missionTitle.textContent='Втеча';ui.missionText.textContent='Повернись на базу у центрі'}else{player.money+=5000;mission.stage=3;mission.done=true;ui.missionTitle.textContent='Місія завершена';ui.missionText.textContent='Відмінна робота · вільний режим'}}
 ui.money.textContent='$ '+String(Math.round(player.money)).padStart(7,'0');ui.health.style.width=player.health+'%';ui.wanted.textContent='★'.repeat(Math.ceil(player.wanted))+'☆'.repeat(5-Math.ceil(player.wanted));
 let near=false;if(!player.inCar)for(const c of cars)if(Math.hypot(c.x-player.x,c.y-player.y)<70){near=true;break}ui.prompt.style.display=near?'block':'none';
}

function draw(){ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(1,1);const camX=player.x-(W/2),camY=player.y-(H/2);ctx.translate(-camX,-camY);
 // ocean and coast
ctx.fillStyle='#10182d';ctx.fillRect(-500,-500,world.w+1000,world.h+1000);ctx.fillStyle='#315c70';ctx.fillRect(world.w-210,-100,410,world.h+200);ctx.fillStyle='#b79e65';ctx.fillRect(world.w-250,-100,45,world.h+200);ctx.fillStyle='#5ea698';ctx.fillRect(world.w-205,-100,8,world.h+200);
 // city ground
ctx.fillStyle='#5e6865';ctx.fillRect(0,0,world.w,world.h);
ctx.fillStyle='#59645f';
for(let x=0;x<world.w;x+=390)ctx.fillRect(x,0,38,world.h);
for(let y=0;y<world.h;y+=290)ctx.fillRect(0,y,world.w,38);
// lane lines
ctx.fillStyle='#b7b58a';ctx.globalAlpha=.45;
for(let x=19;x<world.w;x+=390)for(let y=0;y<world.h;y+=38){ctx.fillRect(x,y+15,3,15)}
for(let y=19;y<world.h;y+=290)for(let x=0;x<world.w;x+=38){ctx.fillRect(x+15,y,15,3)}ctx.globalAlpha=1;
 // park
ctx.fillStyle='#34724e';ctx.fillRect(724,1120,230,160);ctx.fillStyle='#5d965e';for(let i=0;i<12;i++){ctx.beginPath();ctx.arc(750+(i%4)*55,1145+(i/4|0)*42,18,0,7);ctx.fill()}
 // buildings
for(const b of buildings){ctx.fillStyle='#172025';ctx.fillRect(b.x+8,b.y+10,b.w,b.h);ctx.fillStyle=b.color;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle=b.accent;ctx.fillRect(b.x+14,b.y+14,b.w-28,10);ctx.fillStyle='#18272b';for(let x=b.x+25;x<b.x+b.w-20;x+=50){for(let y=b.y+42;y<b.y+b.h-20;y+=55){ctx.fillRect(x,y,24,18);ctx.fillStyle='#93a8a2';ctx.fillRect(x+3,y+3,18,5);ctx.fillStyle='#18272b'}}}
 // mission marker
if(mission.stage<3){const m=mission.points[mission.stage],pulse=.5+.5*Math.sin(performance.now()/180);ctx.fillStyle=`rgba(255,210,60,${.18+pulse*.12})`;ctx.beginPath();ctx.arc(m.x,m.y,65+pulse*12,0,7);ctx.fill();ctx.fillStyle='#ffd23c';ctx.beginPath();ctx.arc(m.x,m.y,22,0,7);ctx.fill();ctx.fillStyle='#fff3a3';ctx.beginPath();ctx.arc(m.x,m.y,8,0,7);ctx.fill()}
 // cars
for(const c of cars)drawCar(c);
 // peds
for(const p of peds){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='#20282b';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();ctx.fillStyle=p.color;ctx.fillRect(-7,-6,14,12);ctx.fillStyle='#dec1a4';ctx.beginPath();ctx.arc(8,0,5,0,7);ctx.fill();ctx.restore()}
 // shots
for(const s of shots){ctx.fillStyle='#fff4a8';ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill()}
for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/.35);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,3,3)}ctx.globalAlpha=1;
 // player
if(!player.inCar){ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.a);ctx.fillStyle='#11191d';ctx.beginPath();ctx.ellipse(-2,0,12,10,0,0,7);ctx.fill();ctx.fillStyle='#e7b4a0';ctx.beginPath();ctx.arc(7,0,6,0,7);ctx.fill();ctx.fillStyle='#e23f57';ctx.fillRect(-7,-7,11,14);ctx.restore()}
ctx.restore();
}
function drawCar(c){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.fillStyle='#0b1215';ctx.fillRect(-25,-13,55,29);ctx.fillStyle=c.color;ctx.fillRect(-26,-14,52,28);ctx.fillStyle='#1b2d35';ctx.fillRect(-8,-11,24,22);ctx.fillStyle='#91aab0';ctx.fillRect(-5,-9,17,7);ctx.fillRect(-5,2,17,7);ctx.fillStyle='#f6df96';ctx.fillRect(23,-10,5,5);ctx.fillRect(23,5,5,5);ctx.fillStyle='#d22f37';ctx.fillRect(-27,-10,4,5);ctx.fillRect(-27,5,4,5);ctx.fillStyle='#101010';ctx.fillRect(-18,-17,12,4);ctx.fillRect(11,-17,12,4);ctx.fillRect(-18,13,12,4);ctx.fillRect(11,13,12,4);ctx.restore()}

function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;if(running){update(dt);draw()}requestAnimationFrame(loop)}
draw();
})();