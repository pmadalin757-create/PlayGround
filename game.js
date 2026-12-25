import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9b5b0');
scene.fog = new THREE.FogExp2('#a9b5b0', 0.012);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
scene.add(new THREE.HemisphereLight('#d9e3da', '#323a34', 2.15));
const sun = new THREE.DirectionalLight('#ffe3bf', 3.1);
sun.position.set(-24, 35, 18); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -48; sun.shadow.camera.right = 48; sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48;
sun.shadow.bias = -.00025; scene.add(sun);
const fill = new THREE.DirectionalLight('#9ab7c2', 1.05); fill.position.set(20, 9, -38); scene.add(fill);
const mats = {
  ground: new THREE.MeshStandardMaterial({ color: '#59685d', roughness: 1 }),
  path: new THREE.MeshStandardMaterial({ color: '#837d68', roughness: 1 }),
  stone: new THREE.MeshStandardMaterial({ color: '#777d76', roughness: .92 }),
  darkStone: new THREE.MeshStandardMaterial({ color: '#384541', roughness: .9 }),
  bark: new THREE.MeshStandardMaterial({ color: '#55483a', roughness: 1 }),
  pine: new THREE.MeshStandardMaterial({ color: '#30463f', roughness: 1 }),
  pine2: new THREE.MeshStandardMaterial({ color: '#3c554a', roughness: 1 }),
  snow: new THREE.MeshStandardMaterial({ color: '#c4c6b5', roughness: .9 }),
  gold: new THREE.MeshStandardMaterial({ color: '#c79a5f', metalness: .48, roughness: .42 }),
  glow: new THREE.MeshStandardMaterial({ color: '#ffc983', emissive: '#e98235', emissiveIntensity: 1.8, roughness: .5 }),
  player: new THREE.MeshStandardMaterial({ color: '#4a3430', roughness: .88 }),
  cloak: new THREE.MeshStandardMaterial({ color: '#7c4939', roughness: .95 }),
  skin: new THREE.MeshStandardMaterial({ color: '#c69a7c', roughness: .92 }),
  iron: new THREE.MeshStandardMaterial({ color: '#738078', metalness: .7, roughness: .3 }),
  enemy: new THREE.MeshStandardMaterial({ color: '#596a65', roughness: .8 }),
  enemyDark: new THREE.MeshStandardMaterial({ color: '#253735', roughness: .9 }),
  enemyGlow: new THREE.MeshStandardMaterial({ color: '#e98c5c', emissive: '#db573d', emissiveIntensity: 2.3 })
};
function mesh(geo, mat, parent=scene, x=0, y=0, z=0) { const m = new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; }
function group(parent=scene,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;}
function box(parent, mat, x,y,z,sx,sy,sz, rot=0){const m=mesh(new THREE.BoxGeometry(sx,sy,sz),mat,parent,x,y,z);m.rotation.y=rot;return m;}
function cylinder(parent,mat,x,y,z,r1,r2,h,segments=8){return mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat,parent,x,y,z);}

// The trail winds through a compact, explorable stretch of northern forest.
mesh(new THREE.PlaneGeometry(150,160),mats.ground,scene,0,-.28,-30).rotation.x=-Math.PI/2;
mesh(new THREE.PlaneGeometry(8,145),mats.path,scene,0,-.21,-31).rotation.x=-Math.PI/2;
// Dark water and distant ridgelines frame the path without blocking exploration.
const waterMat = new THREE.MeshStandardMaterial({color:'#536c70',roughness:.36,metalness:.1});
mesh(new THREE.PlaneGeometry(42,112),waterMat,scene,45,-.33,-30).rotation.x=-Math.PI/2;
function makeMountain(x,z,sx,sy,sz,color){const m=mesh(new THREE.ConeGeometry(1,1,7),new THREE.MeshStandardMaterial({color,roughness:1}),scene,x,sy/2-1.6,z);m.scale.set(sx,sy,sz);m.rotation.y=.4;return m;}
makeMountain(-53,-49,19,31,14,'#738781');makeMountain(-32,-76,25,42,19,'#83928b');makeMountain(24,-74,24,43,20,'#85918b');makeMountain(62,-51,22,32,18,'#758984');
// Hand-placed pines and scatter give the shoreline a readable silhouette.
let seed=49; function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function makePine(x,z,scale=1){const g=group(scene,x,0,z);cylinder(g,mats.bark,0,1.45*scale,0,.22*scale,.34*scale,2.9*scale,7);for(let i=0;i<3;i++){const y=(2.05+i*.88)*scale;const crown=mesh(new THREE.ConeGeometry((1.32-i*.19)*scale,2.55*scale,7),i%2?mats.pine:mats.pine2,g,0,y,0);crown.rotation.y=.35+i*.3;}return g;}
for(let i=0;i<76;i++){const side=rand()<.5?-1:1;const x=side*(8+rand()*39);const z=17-rand()*104;if(Math.abs(x)<11 && z>-14)continue;makePine(x,z,.72+rand()*.82);}
for(let i=0;i<52;i++){const side=rand()<.5?-1:1;const x=side*(5+rand()*38),z=12-rand()*88;const r=.25+rand()*.75;const rock=mesh(new THREE.DodecahedronGeometry(r,0),mats.stone,scene,x,r*.52-.03,z);rock.rotation.set(rand(),rand()*3,rand());rock.scale.y=.65+rand()*.6;}
// Standing stones mark the old road and first objective.
function runeStone(x,z,h=3){const g=group(scene,x,0,z);const pillar=mesh(new THREE.BoxGeometry(.8,h,.7),mats.darkStone,g,0,h/2,0);pillar.rotation.z=.05;const cap=mesh(new THREE.DodecahedronGeometry(.57,0),mats.stone,g,0,h-.05,0);cap.scale.set(1,.6,.75);const rune=box(g,mats.gold,.015,h*.54,.363,.07,.95,.025,-.09);rune.material= new THREE.MeshStandardMaterial({color:'#d2ad79',emissive:'#785334',emissiveIntensity:.42});return g;}
runeStone(-4,-13,3.8);runeStone(4,-13,3.2);runeStone(-4,-48,3.1);runeStone(4,-48,3.6);
// Broken longhouse at the drowned village.
for(let i=0;i<8;i++){const x=-5+i*1.35;box(scene,mats.darkStone,x,.62,-39,.85,1.25,.8,(rand()-.5)*.1);}
box(scene,mats.bark,-.5,2.1,-40,8,.25,.3,.04);box(scene,mats.bark,-4.5,2.3,-40,1.9,.26,.28,-.35);box(scene,mats.bark,3.5,2.25,-40,2,.26,.28,.35);
for(let i=0;i<5;i++){const b=box(scene,mats.bark,-4+i*1.8,.24,-35.8,1.3,.16,.32,rand()*.16);}
// Shrine bell suspended in a split oak, lit by a dying ember.
const bellTree=group(scene,0,0,-59);cylinder(bellTree,mats.bark,0,3.3,0,.4,.7,6,7);box(bellTree,mats.bark,0,5.5,0,5,.28,.3,.18);box(bellTree,mats.bark,-1.7,5.15,0,1.9,.24,.28,-.54);box(bellTree,mats.bark,1.7,5.16,0,1.9,.24,.28,.54);
const bell=mesh(new THREE.CylinderGeometry(.62,.42,.8,10),mats.gold,bellTree,0,4.62,.45);bell.rotation.x=.18;const clapper=mesh(new THREE.SphereGeometry(.12,8,6),mats.gold,bellTree,0,4.08,.45);
const ember=mesh(new THREE.IcosahedronGeometry(.15,1),mats.glow,scene,0,.9,-58.7);const emberLight=new THREE.PointLight('#ff8c48',3,10);emberLight.position.set(0,1.5,-59);scene.add(emberLight);
// Old boundary gate / final chapter threshold.
for(const x of [-4.3,4.3]){box(scene,mats.darkStone,x,3.25,-75,1,6.5,1.1);const cap=mesh(new THREE.DodecahedronGeometry(.78,0),mats.stone,scene,x,6.7,-75);}
box(scene,mats.bark,0,6.2,-75,9.5,.4,.6);for(let i=-2;i<=2;i++)box(scene,mats.bark,i*1.7,2.8,-75,.16,5.6,.18);
const gateGlow=mesh(new THREE.TorusGeometry(2.5,.055,6,40),mats.glow,scene,0,3,-74.35);gateGlow.rotation.y=Math.PI/2;

// Eira: layered leather, fur mantle, braid, and a rune-cut hand axe.
const player=group(scene,0,0,14);player.rotation.y=Math.PI;
const torso=mesh(new THREE.CapsuleGeometry(.43,.88,4,8),mats.player,player,0,1.32,0);torso.rotation.z=-.04;
const cloak=mesh(new THREE.ConeGeometry(.68,1.42,7),mats.cloak,player,0,1.2,.22);cloak.rotation.x=Math.PI;
mesh(new THREE.SphereGeometry(.36,10,8),mats.skin,player,0,2.18,0);
const hair=mesh(new THREE.SphereGeometry(.39,9,7),mats.bark,player,0,2.36,-.045);hair.scale.set(1.05,.64,1.04);
const braid=cylinder(player,mats.bark,.27,1.9,.05,.08,.08,.8,6);braid.rotation.z=-.3;
for(const side of [-1,1]){const arm=mesh(new THREE.CapsuleGeometry(.13,.5,3,6),mats.player,player,side*.48,1.42,0);arm.rotation.z=side*-.22;const leg=mesh(new THREE.CapsuleGeometry(.17,.58,3,6),mats.darkStone,player,side*.2,.45,0);leg.rotation.z=side*.035;}
box(player,mats.gold,-.28,1.9,.1,.56,.14,.5,.08);
const axe=group(player,.54,1.34,.04);cylinder(axe,mats.bark,0,-.25,0,.055,.07,.8,7);const axeHead=mesh(new THREE.BoxGeometry(.4,.26,.11),mats.iron,axe,.17,.08,0);axeHead.rotation.z=-.25;mesh(new THREE.ConeGeometry(.23,.18,4),mats.iron,axe,.37,.075,0).rotation.z=-Math.PI/2;
const axeRing=mesh(new THREE.TorusGeometry(.1,.022,5,10),mats.gold,axe,0,.02,.065);axeRing.rotation.x=Math.PI/2;

const marker=group(scene,0,.08,-13);const ring=mesh(new THREE.TorusGeometry(.78,.045,7,32),mats.glow,marker,0,.05,0);ring.rotation.x=-Math.PI/2;const beam=mesh(new THREE.CylinderGeometry(.025,.16,2.6,8,1,true),new THREE.MeshBasicMaterial({color:'#e4b77c',transparent:true,opacity:.2,side:THREE.DoubleSide}),marker,0,1.4,0);
const playerState={health:100,stamina:100,speed:5.2,attackAt:0,dodgeUntil:0,invulnUntil:0,throwAt:0,hitFlash:0};
let enemies=[];let active=false,paused=false,dialogueOpen=false,storyStep=0,interactTarget=null,death=false,elapsed=0,lastTime=0,attackAnim=0,throwAnim=0,toastTimer=0;
let camYaw=0,camPitch=.22,mouseDown=false,lastPointer={x:0,y:0};
const keys={};
const $=s=>document.querySelector(s);
const ui={title:$('#title-screen'),pause:$('#pause-screen'),ending:$('#ending-screen'),hud:$('#hud'),objective:$('#objective'),health:$('#health-fill'),healthValue:$('#health-value'),stamina:$('#stamina-fill'),prompt:$('#interact-prompt'),toast:$('#toast'),dialogue:$('#dialogue'),speaker:$('#speaker'),copy:$('#dialogue-copy'),controls:$('#controls-hint'),enemy:$('#enemy-readout'),enemyFill:$('#enemy-fill'),mobile:$('#mobile-controls')};
const story=[
 {speaker:'EIRA',text:'Three winters since I last heard this road. The pines have grown over the wheel ruts… but the stones still remember.'},
 {speaker:'EIRA',text:'The first rune is warm. Someone passed this way before the snow. Someone who knew my name.'},
 {speaker:'EIRA',text:'The village bell. My brother rang it the night the sea took him. Why is its voice calling from inland?'},
 {speaker:'EIRA',text:'Those things wore the faces of the drowned. I will not let them keep the bell. Not while there is breath in me.'},
 {speaker:'EIRA',text:'The bell has no clapper. The sound came from beneath the ice… and it answered when I touched it.'},
 {speaker:'EIRA',text:'Beyond this gate is the old fjord road. If my brother left a trail, it leads north. I am coming, Soren.'}
];
function setObjective(title,detail){ui.objective.querySelector('strong').textContent=title;ui.objective.querySelector('em').textContent=detail;}
let toastTimerId;function toast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimerId);toastTimerId=setTimeout(()=>ui.toast.classList.remove('show'),2400);}
function showDialogue(index){dialogueOpen=true;ui.dialogue.hidden=false;ui.speaker.textContent=story[index].speaker;ui.copy.textContent=story[index].text;}
function makeEnemy(x,z,index){
 const root=group(scene,x,0,z);root.userData={hp:66,maxHp:66,attackAt:0,phase:rand()*6,index,dead:false};
 const body=mesh(new THREE.CapsuleGeometry(.4,.8,4,7),mats.enemy,root,0,1.15,0);body.rotation.z=-.12;
 const hood=mesh(new THREE.SphereGeometry(.38,8,7),mats.enemyDark,root,0,1.92,-.03);hood.scale.set(1,1.05,.95);
 const mask=mesh(new THREE.BoxGeometry(.37,.2,.08),mats.darkStone,root,0,1.83,.32);
 for(const side of [-1,1]){const eye=mesh(new THREE.SphereGeometry(.045,6,5),mats.enemyGlow,root,side*.1,1.87,.375);}
 for(const side of [-1,1]){const arm=mesh(new THREE.CapsuleGeometry(.12,.48,3,6),mats.enemy,root,side*.42,1.23,.03);arm.rotation.z=side*-.25;const leg=mesh(new THREE.CapsuleGeometry(.15,.43,3,6),mats.enemyDark,root,side*.19,.42,0);}
 const weapon=mesh(new THREE.BoxGeometry(.13,.7,.13),mats.darkStone,root,.58,.82,.16);weapon.rotation.z=-.25;
 const flame=mesh(new THREE.IcosahedronGeometry(.12,1),mats.enemyGlow,root,0,2.38,0);flame.scale.y=1.8;
 enemies.push(root);return root;
}
function spawnWave(){enemies.forEach(e=>scene.remove(e));enemies=[];makeEnemy(-2.2,-33,0);makeEnemy(2.5,-36,1);makeEnemy(-1,-41,2);ui.enemy.hidden=false;ui.enemyFill.style.width='100%';setObjective('Silence the hollowed','Defeat the drowned guardians');toast('THE DEAD HAVE HEARD THE BELL');}
function nearestEnemy(max=3){let best=null,dist=max;for(const e of enemies){if(e.userData.dead)continue;const d=e.position.distanceTo(player.position);if(d<dist){best=e;dist=d;}}return best;}
function damageEnemy(e,amount){if(!e||e.userData.dead)return;e.userData.hp-=amount;e.scale.set(1.12,.92,1.12);setTimeout(()=>{if(e.parent)e.scale.set(1,1,1)},100);if(e.userData.hp<=0){e.userData.dead=true;scene.remove(e);toast('HOLLOWED RETURNED TO THE MIST');}else{const remaining=enemies.filter(x=>!x.userData.dead).length;ui.enemyFill.style.width=`${Math.max(0,e.userData.hp/e.userData.maxHp*100)}%`;}
 const left=enemies.filter(x=>!x.userData.dead).length;if(left===0&&storyStep===2){ui.enemy.hidden=true;storyStep=3;showDialogue(3);}}
function lightAttack(){if(!active||paused||dialogueOpen||playerState.attackAt>elapsed)return;playerState.attackAt=elapsed+.54;attackAnim=.33;const target=nearestEnemy(3.25);if(target){damageEnemy(target,34);const dir=target.position.clone().sub(player.position).normalize();target.position.addScaledVector(dir,.48);}
 else toast('THE AXE CUTS ONLY FOG');}
function throwAxe(){if(!active||paused||dialogueOpen||playerState.throwAt>elapsed)return;playerState.throwAt=elapsed+3.6;throwAnim=.62;let target=null,d=15;for(const e of enemies){if(e.userData.dead)continue;const dist=e.position.distanceTo(player.position);if(dist<d){d=dist;target=e;}}if(target){setTimeout(()=>damageEnemy(target,46),260);toast('RUNE-AXE — RETURNING');}else toast('THE AXE RETURNS TO YOUR HAND');}
function dodge(){if(!active||paused||dialogueOpen||playerState.stamina<24||playerState.dodgeUntil>elapsed)return;playerState.stamina-=24;playerState.dodgeUntil=elapsed+.42;playerState.invulnUntil=elapsed+.48;}
function interact(){if(!interactTarget||dialogueOpen||!active)return;const action=interactTarget;interactTarget=null;ui.prompt.hidden=true;
 if(action==='rune'){storyStep=1;showDialogue(1);}
 else if(action==='village'){storyStep=2;showDialogue(2);}
 else if(action==='bell'){storyStep=4;showDialogue(4);bell.rotation.z=.38;clapper.rotation.x=.4;emberLight.intensity=4;}
 else if(action==='gate'){storyStep=5;showDialogue(5);}
}
function dialogueContinue(){if(!dialogueOpen)return;ui.dialogue.hidden=true;dialogueOpen=false;
 if(storyStep===1){setObjective('Find the drowned village','A bell rings somewhere beyond the pines');toast('NEW OBJECTIVE');}
 else if(storyStep===2){spawnWave();}
 else if(storyStep===3){setObjective('Examine the bell','The drowned village is quiet again');toast('NEW OBJECTIVE');}
 else if(storyStep===4){setObjective('Pass through the old gate','Follow the sound beneath the ice');toast('NEW OBJECTIVE');}
 else if(storyStep===5){finishChapter();}
}
function finishChapter(){active=false;ui.ending.hidden=false;$('#ending-copy').textContent='Far below the ice, something answers. The fjord has remembered your name.';}
function updateTarget(){let pos,kind,label;
 if(storyStep===0){pos=new THREE.Vector3(0,0,-13);kind='rune';label='READ THE RUNES';}
 else if(storyStep===1){pos=new THREE.Vector3(0,0,-38);kind='village';label='SEARCH THE RUINS';}
 else if(storyStep===3){pos=new THREE.Vector3(0,0,-59);kind='bell';label='TOUCH THE BELL';}
 else if(storyStep===4){pos=new THREE.Vector3(0,0,-75);kind='gate';label='PASS THROUGH';}
 else {interactTarget=null;ui.prompt.hidden=true;marker.visible=false;return;}
 marker.visible=true;marker.position.set(pos.x,.07,pos.z);ring.rotation.z=elapsed*.6;
 const dist=player.position.distanceTo(pos);interactTarget=dist<3.05?kind:null;ui.prompt.hidden=!interactTarget;
 if(interactTarget){ui.prompt.querySelector('span').textContent=label;}
}
function updatePlayer(dt){
 const forward=new THREE.Vector3(Math.sin(camYaw),0,-Math.cos(camYaw));const right=new THREE.Vector3(Math.cos(camYaw),0,Math.sin(camYaw));const move=new THREE.Vector3();
 if(keys.KeyW||keys.ArrowUp)move.add(forward);if(keys.KeyS||keys.ArrowDown)move.sub(forward);if(keys.KeyD||keys.ArrowRight)move.add(right);if(keys.KeyA||keys.ArrowLeft)move.sub(right);
 if(joyInput.x||joyInput.y){move.addScaledVector(right,joyInput.x);move.addScaledVector(forward,joyInput.y);}
 if(move.lengthSq()>0){move.normalize();const running=keys.ShiftLeft||keys.ShiftRight;const speed=running&&playerState.stamina>2?7.25:5.15;if(running&&speed>6)playerState.stamina=Math.max(0,playerState.stamina-dt*18);else playerState.stamina=Math.min(100,playerState.stamina+dt*13);
 const dodgeMult=playerState.dodgeUntil>elapsed?2.75:1;player.position.addScaledVector(move,speed*dodgeMult*dt);player.rotation.y=Math.atan2(move.x,move.z);}
 else playerState.stamina=Math.min(100,playerState.stamina+dt*18);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-21,21);player.position.z=THREE.MathUtils.clamp(player.position.z,-81,20);
 const moving=move.lengthSq()>0;torso.position.y=1.32+(moving?Math.abs(Math.sin(elapsed*10))*.045:Math.sin(elapsed*2)*.018);
 cloak.rotation.x=Math.PI+(moving?Math.sin(elapsed*9)*.055:0);
 if(attackAnim>0){attackAnim=Math.max(0,attackAnim-dt);axe.rotation.z=-Math.sin((.33-attackAnim)/.33*Math.PI)*1.45;}
 else if(throwAnim>0){throwAnim=Math.max(0,throwAnim-dt);axe.visible=throwAnim<.25;axe.rotation.z=0;}else{axe.visible=true;axe.rotation.z=0;}
}
function updateEnemies(dt){const live=enemies.filter(e=>!e.userData.dead);for(const e of live){const delta=player.position.clone().sub(e.position);delta.y=0;const dist=delta.length();if(dist>1.7){delta.normalize();e.position.addScaledVector(delta,dt*(dist>3?1.7:.75));e.rotation.y=Math.atan2(delta.x,delta.z);e.position.y=.018+Math.sin(elapsed*4+e.userData.phase)*.025;}else if(elapsed>e.userData.attackAt){e.userData.attackAt=elapsed+1.55;if(elapsed>playerState.invulnUntil){playerState.health=Math.max(0,playerState.health-9);playerState.hitFlash=.18;toast('EIRA TAKES A HIT');if(playerState.health<=0){death=true;active=false;$('#ending-copy').textContent='The fjord claims another name. Your journey begins again.';ui.ending.querySelector('h2').innerHTML='LOST TO THE<br><i>FJORD</i>';ui.ending.hidden=false;$('#again-button').textContent='RISE AGAIN ↻';}}}}
 if(live.length){let close=live.reduce((a,b)=>a.position.distanceTo(player.position)<b.position.distanceTo(player.position)?a:b);ui.enemyFill.style.width=`${Math.max(0,close.userData.hp/close.userData.maxHp*100)}%`;}}
function updateCamera(dt){const target=new THREE.Vector3(player.position.x,1.35,player.position.z);const distance=8.5;const desired=new THREE.Vector3(target.x+Math.sin(camYaw)*distance*Math.cos(camPitch),target.y+3.1+Math.sin(camPitch)*2.5,target.z+Math.cos(camYaw)*distance*Math.cos(camPitch));camera.position.lerp(desired,1-Math.exp(-dt*5));camera.lookAt(target.x,target.y+.25,target.z);}
function updateHud(){ui.health.style.width=`${playerState.health}%`;ui.healthValue.textContent=Math.ceil(playerState.health);ui.stamina.style.width=`${playerState.stamina}%`;}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-lastTime)/1000||0);lastTime=now;elapsed+=dt;
 if(active&&!paused&&!dialogueOpen){updatePlayer(dt);updateEnemies(dt);updateTarget();updateHud();}
 else if(!active){player.position.y=0;}
 updateCamera(dt);if(ember){ember.scale.setScalar(.85+Math.sin(elapsed*8)*.16);emberLight.intensity=2.7+Math.sin(elapsed*7)*.55;}
 renderer.render(scene,camera);
}
requestAnimationFrame(frame);
const joyInput={x:0,y:0};let joyPointer=null;
function beginChapter(){if(active)return;ui.title.hidden=true;ui.hud.hidden=false;ui.controls.hidden=matchMedia('(pointer:coarse)').matches;ui.mobile.hidden=!matchMedia('(pointer:coarse)').matches;active=true;paused=false;storyStep=0;showDialogue(0);setObjective('Find the first rune','Follow the trail through the pines');toast('CHAPTER I — THE BELL IN THE FOG');}
function togglePause(){if(!active&&!paused)return;if(dialogueOpen)return;paused=!paused;ui.pause.hidden=!paused;}
$('#begin-button').addEventListener('click',beginChapter);
$('#pause-button').addEventListener('click',togglePause);
$('#resume-button').addEventListener('click',togglePause);
$('#restart-button').addEventListener('click',()=>location.reload());
$('#again-button').addEventListener('click',()=>location.reload());
$('#dialogue-next').addEventListener('click',dialogueContinue);
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Escape')togglePause();if(e.code==='KeyE'||e.code==='Enter'){if(dialogueOpen)dialogueContinue();else interact();}if(e.code==='Space')dodge();if(e.code==='KeyF')throwAxe();});
window.addEventListener('keyup',e=>{keys[e.code]=false;});
canvas.addEventListener('pointerdown',e=>{if(e.button===2){throwAxe();return;}if(e.button!==0)return;mouseDown=true;lastPointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!mouseDown)return;const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;camYaw-=dx*.006;camPitch=THREE.MathUtils.clamp(camPitch+dy*.004,-.18,.68);lastPointer={x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointerup',e=>{if(mouseDown){const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;mouseDown=false;if(Math.abs(dx)+Math.abs(dy)<8)lightAttack();}});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('wheel',e=>{camera.fov=THREE.MathUtils.clamp(camera.fov+e.deltaY*.018,42,68);camera.updateProjectionMatrix();},{passive:true});
$('#mobile-attack').addEventListener('pointerdown',e=>{e.preventDefault();lightAttack();});
$('#mobile-throw').addEventListener('pointerdown',e=>{e.preventDefault();throwAxe();});
$('#mobile-dodge').addEventListener('pointerdown',e=>{e.preventDefault();dodge();});
const joy=$('#joy');joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);updateJoy(e);});
joy.addEventListener('pointermove',e=>{if(joyPointer===e.pointerId)updateJoy(e);});
function updateJoy(e){const r=joy.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/(r.width*.38),dy=(r.top+r.height/2-e.clientY)/(r.height*.38);joyInput.x=THREE.MathUtils.clamp(dx,-1,1);joyInput.y=THREE.MathUtils.clamp(dy,-1,1);joy.querySelector('i').style.transform=`translate(${joyInput.x*17}px,${-joyInput.y*17}px)`;}
joy.addEventListener('pointerup',()=>{joyPointer=null;joyInput.x=joyInput.y=0;joy.querySelector('i').style.transform='';});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
setTimeout(()=>$('#loading').classList.add('done'),500);
