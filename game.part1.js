(()=>{
"use strict";
const $=id=>document.getElementById(id);
const cv=$("c"),ctx=cv.getContext("2d"),video=$("cam");
let W=0,H=0;
let R3=null,scene3,cam3,gunG,slideG,flashMesh,flashLight,bullets3=[],metalMat,darkMat;
let chestMat=null,chestLidMat=null;
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);resize3D();}
addEventListener("resize",resize);resize();

const SUPABASE_URL="https://iwvryguczimqlaeihxol.supabase.co";
const SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3dnJ5Z3VjemltcWxhZWloeG9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTU5MTksImV4cCI6MjExMzE5MTkxOX0.w8duBP7J4NMd9P_ibev8I5c3dmowGbB0qoQ8ASgsi-I";
const supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);

const WEAPONS={
  fists:{id:"fists",name:"Mani nude",icon:"✊",damage:12,ammo:1,shieldPierce:0,unlockScore:0,desc:"Niente in mano",style:"fists",ammoLabel:"—",ammoColor:"#aaa",bulletColor:0xffffff,gunColor:0x333333},
  pistol:{id:"pistol",name:"Pistola",icon:"🔫",damage:35,ammo:12,shieldPierce:0,unlockScore:0,desc:"Standard",style:"pistol",ammoLabel:"9mm",ammoColor:"#ffd24a",bulletColor:0xfff1a8,gunColor:0x4b505d},
  rifle:{id:"rifle",name:"Fucile",icon:"🔫",damage:55,ammo:8,shieldPierce:0,unlockScore:150,desc:"Alto danno",style:"rifle",ammoLabel:"5.56 NATO",ammoColor:"#d4a017",bulletColor:0xffcc44,gunColor:0x3a4555},
  smg:{id:"smg",name:"Mitra",icon:"⚡",damage:28,ammo:20,shieldPierce:0,unlockScore:300,desc:"Tante munizioni",style:"smg",ammoLabel:"9mm HP",ammoColor:"#e8e8e8",bulletColor:0xffe8a0,gunColor:0x555c6c},
  laser:{id:"laser",name:"Laser",icon:"💠",damage:40,ammo:10,shieldPierce:0.5,unlockScore:500,desc:"Penetra 50% scudo",style:"laser",ammoLabel:"Cella Energia",ammoColor:"#5fd0ff",bulletColor:0x5fd0ff,gunColor:0x1a3a5c},
  plasma:{id:"plasma",name:"Plasma",icon:"🔥",damage:70,ammo:6,shieldPierce:0.3,unlockScore:800,desc:"Danno devastante",style:"plasma",ammoLabel:"Nucleo Plasma",ammoColor:"#ff6a2a",bulletColor:0xff6a2a,gunColor:0x6a3018}
};
let inventory=["pistol"],equippedWeapon="pistol",totalScore=0;
let matchInventory=[],matchEquipped="fists";
function getWeapon(){return WEAPONS[matchEquipped]||WEAPONS.fists;}
function loadInventoryFromUser(user){const meta=user?.user_metadata||{};inventory=Array.isArray(meta.inventory)&&meta.inventory.length?meta.inventory:["pistol"];if(!inventory.includes("pistol"))inventory.unshift("pistol");equippedWeapon=meta.equippedWeapon&&inventory.includes(meta.equippedWeapon)?meta.equippedWeapon:"pistol";totalScore=meta.totalScore||0;}
async function saveInventory(){const {data:{user}}=await supabase.auth.getUser();if(!user)return;await supabase.auth.updateUser({data:{inventory,equippedWeapon,totalScore}});}

const GOAL=3,TIME=60,AIM_DIST=10,OPEN_TIME=3.0;
let state="menu",ammo,maxAmmo,score,downed,shots,hits,reloadT,recoil,flash,timeLeft,lastT,floaters,particles,hitMarker=0,currentDamage=12,currentPierce=0;
let chests=[],chestFocus=null,chestProgress=0,lastChestSpawn=0,lootToast=null,lootToastT=0;
let model=null,tracks=[],ac=null;

function clearChests(){for(const c of chests){if(c.mesh&&scene3)scene3.remove(c.mesh);}chests=[];chestFocus=null;chestProgress=0;}
function makeChestMesh(){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.26,0.30),chestMat);body.position.y=0.13;const lid=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.08,0.32),chestLidMat);lid.position.set(0,0.28,0);lid.name="lid";const lock=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.07,0.04),new THREE.MeshStandardMaterial({color:0xffd24a,metalness:.9,roughness:.25}));lock.position.set(0,0.20,0.16);g.add(body,lid,lock);return g;}
function spawnChest(forceAngle){if(!R3||!scene3||!cam3)return;if(chests.filter(c=>!c.opened).length>=4)return;const yaw=(typeof forceAngle==="number"?forceAngle:(Math.random()-0.5)*1.6);const pitch=(Math.random()-0.5)*0.35;const dist=2.2+Math.random()*1.4;const mesh=makeChestMesh();const dir=new THREE.Vector3(Math.sin(yaw),Math.sin(pitch)*0.6,-Math.cos(yaw)).normalize();const pos=cam3.position.clone().add(dir.multiplyScalar(dist));pos.y=cam3.position.y-1.15;mesh.position.copy(pos);mesh.lookAt(cam3.position.x,mesh.position.y,cam3.position.z);scene3.add(mesh);chests.push({mesh,opened:false,openAnim:0,spawnT:performance.now(),bob:Math.random()*6.28,worldPos:pos.clone()});lastChestSpawn=performance.now();}
function rollLoot(){if(matchEquipped==="fists"||!matchInventory.includes("pistol"))return{type:"weapon",id:"pistol",label:"Pistola 🔫"};const pool=[];for(const id of inventory){if(id==="fists")continue;if(!matchInventory.includes(id))pool.push({type:"weapon",id,label:(WEAPONS[id]?.icon||"")+" "+(WEAPONS[id]?.name||id)});}pool.push({type:"ammo",label:"+ munizioni complete"});pool.push({type:"score",pts:40,label:"+40 punti"});if(Math.random()<0.35)pool.push({type:"score",pts:80,label:"+80 punti bonus"});if(Math.random()<0.25){const rares=["smg","rifle","laser","plasma"].filter(id=>!matchInventory.includes(id));if(rares.length){const id=rares[Math.floor(Math.random()*rares.length)];pool.push({type:"weapon",id,label:"★ "+(WEAPONS[id]?.name||id),temp:true});}}return pool[Math.floor(Math.random()*pool.length)];}
function applyLoot(loot){if(loot.type==="weapon"&&WEAPONS[loot.id]){if(!matchInventory.includes(loot.id))matchInventory.push(loot.id);matchEquipped=loot.id;const w=getWeapon();maxAmmo=w.ammo;ammo=maxAmmo;currentDamage=w.damage;currentPierce=w.shieldPierce||0;applyGunStyle();if(!inventory.includes(loot.id)&&!loot.temp){inventory.push(loot.id);saveInventory();}}else if(loot.type==="ammo")ammo=maxAmmo;else if(loot.type==="score")score+=(loot.pts||40);lootToast=loot.label;lootToastT=2.4;sfx.loot();vib([30,40,30]);floaters.push({x:W/2,y:H*0.38,t:0,txt:loot.label});}
