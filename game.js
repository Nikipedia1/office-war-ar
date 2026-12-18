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
function loadInventoryFromUser(user){const meta=user?.user_metadata||{};inventory=Array.isArray(meta.inventory)&&meta.inventory.length?meta.inventory:["pistol"];if(!inventory.includes("pistol"))inventory.unshift("pistol");equippedWeapon=meta.equippedWeapon&&WEAPONS[meta.equippedWeapon]?meta.equippedWeapon:"pistol";totalScore=typeof meta.totalScore==="number"?meta.totalScore:0;Object.values(WEAPONS).forEach(w=>{if(w.id==="fists")return;if(totalScore>=w.unlockScore&&!inventory.includes(w.id))inventory.push(w.id);});updateEquippedInfo();}
async function saveInventory(){if(!currentUser)return;try{await supabase.auth.updateUser({data:{inventory,equippedWeapon,totalScore}});}catch(e){}}
function unlockCheck(scoreGained){totalScore+=scoreGained;let unlocked=[];Object.values(WEAPONS).forEach(w=>{if(w.id==="fists")return;if(totalScore>=w.unlockScore&&!inventory.includes(w.id)){inventory.push(w.id);unlocked.push(w.name);}});saveInventory();return unlocked;}
function updateEquippedInfo(){const w=getWeapon();const el=$("equippedInfo");if(el)el.innerHTML=matchEquipped==="fists"?`Mani nude ✊ · Trova una <b style="color:#ffd24a">cassa</b> e tieni il mirino 3s`:`Arma: ${w.icon} ${w.name} · Danno ${w.damage} · <span style="color:${w.ammoColor}">${w.ammoLabel}</span>`;}
function renderInventory(){const list=$("invList");list.innerHTML="";Object.values(WEAPONS).forEach(w=>{if(w.id==="fists")return;const owned=inventory.includes(w.id),equipped=equippedWeapon===w.id;const div=document.createElement("div");div.className="inv-item"+(equipped?" equipped":"")+(!owned?" inv-locked":"");div.innerHTML=`<div class="icon">${w.icon}</div><div class="info"><div class="name">${w.name}${equipped?" ✓":""}</div><div class="stats">Danno ${w.damage} · Munizioni ${w.ammo}</div><div class="stats" style="color:${w.ammoColor}">Munizione: <b>${w.ammoLabel}</b></div><div class="stats">${owned?w.desc:"Sblocca a "+w.unlockScore+" punti"}</div></div><button type="button">${!owned?"🔒":equipped?"Equipaggiata":"Equipaggia"}</button>`;const btn=div.querySelector("button");if(owned&&!equipped)btn.addEventListener("click",()=>{equippedWeapon=w.id;saveInventory();updateEquippedInfo();renderInventory();});list.appendChild(div);});}
$("openInv").addEventListener("click",()=>{renderInventory();$("start").classList.add("hide");$("inventory").classList.remove("hide");});
$("endToInv").addEventListener("click",()=>{renderInventory();$("end").classList.add("hide");$("inventory").classList.remove("hide");});
$("closeInv").addEventListener("click",()=>{$("inventory").classList.add("hide");$("start").classList.remove("hide");});

const AVATARS=["🎯","🔥","⚡","💀","😎","🤖","🥷","🚀","🦊","🐺","🦁","🐯","🐉","👾","💣"];
let selectedAvatar=AVATARS[0];
function buildAvatarGrid(){const grid=$("avatarGrid");grid.innerHTML="";AVATARS.forEach(av=>{const btn=document.createElement("button");btn.type="button";btn.className="avatar-btn"+(av===selectedAvatar?" selected":"");btn.textContent=av;btn.addEventListener("click",()=>{selectedAvatar=av;document.querySelectorAll(".avatar-btn").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");});grid.appendChild(btn);});}
buildAvatarGrid();

let currentUser=null,authMode="register";
function setUserUI(user){currentUser=user;const username=user?.user_metadata?.username||user?.email?.split("@")[0]||"Player";const avatar=user?.user_metadata?.avatar||"🎯";$("badgeAv").textContent=avatar;$("badgeName").textContent="@"+username;$("userBadge").classList.remove("hide");loadInventoryFromUser(user);}
function clearUserUI(){currentUser=null;$("userBadge").classList.add("hide");inventory=["pistol"];equippedWeapon="pistol";totalScore=0;}
function showAuthMsg(text,isError=true){const el=$("authMsg");el.textContent=text;el.className=isError?"auth-error":"auth-success";}
function switchAuthMode(mode){authMode=mode;window.__authMode=mode;$("tabRegister").classList.toggle("active",mode==="register");$("tabLogin").classList.toggle("active",mode==="login");$("authSubmit").textContent=mode==="register"?"Crea Account":"Accedi";$("username").style.display=mode==="register"?"block":"none";$("avatarSection").style.display=mode==="register"?"block":"none";showAuthMsg("");}
window.__switchAuth=switchAuthMode;
$("tabRegister").onclick=()=>switchAuthMode("register");
$("tabLogin").onclick=()=>switchAuthMode("login");
$("tabRegister").ontouchend=(e)=>{e.preventDefault();switchAuthMode("register");};
$("tabLogin").ontouchend=(e)=>{e.preventDefault();switchAuthMode("login");};

async function doAuth(){
  const username=$("username").value.trim();
  const email=$("email").value.trim().toLowerCase();
  const password=$("password").value;
  $("authSubmit").disabled=true;showAuthMsg("Attendi...",false);
  try{
    if(authMode==="register"){
      if(!username||username.length<3){showAuthMsg("Nome utente: min 3");$("authSubmit").disabled=false;return;}
      if(!email||!email.includes("@")){showAuthMsg("Email non valida");$("authSubmit").disabled=false;return;}
      if(!password||password.length<6){showAuthMsg("Password: min 6");$("authSubmit").disabled=false;return;}
      const {data,error}=await supabase.auth.signUp({email,password,options:{data:{username,avatar:selectedAvatar,inventory:["pistol"],equippedWeapon:"pistol",totalScore:0}}});
      if(error)throw error;
      if(data.user){setUserUI(data.user);showAuthMsg("Account creato!",false);setTimeout(()=>{$("auth").classList.add("hide");$("start").classList.remove("hide");},700);}
      else showAuthMsg("Controlla email",false);
    } else {
      if(!email||!email.includes("@")){showAuthMsg("Inserisci email");$("authSubmit").disabled=false;return;}
      if(!password){showAuthMsg("Inserisci password");$("authSubmit").disabled=false;return;}
      const {data,error}=await supabase.auth.signInWithPassword({email,password});
      if(error)throw error;
      setUserUI(data.user);showAuthMsg("Accesso ok!",false);
      setTimeout(()=>{$("auth").classList.add("hide");$("start").classList.remove("hide");},500);
    }
  }catch(err){
    let msg=err.message||"Errore";
    if(msg.includes("already registered")||msg.includes("User already registered"))msg="Email già registrata. Usa Accedi.";
    else if(msg.includes("Invalid login"))msg="Email o password non validi";
    else if(msg.includes("Email not confirmed"))msg="Conferma prima la email (o disattiva conferma in Supabase)";
    showAuthMsg(msg);
  }
  $("authSubmit").disabled=false;
}
window.__doAuth=()=>{if(!$("authSubmit").disabled)doAuth();};
$("authSubmit").onclick=window.__doAuth;
$("authSubmit").ontouchend=(e)=>{e.preventDefault();window.__doAuth();};
$("logout").addEventListener("click",async()=>{await supabase.auth.signOut();clearUserUI();$("start").classList.add("hide");$("auth").classList.remove("hide");$("username").value="";$("email").value="";$("password").value="";showAuthMsg("");switchAuthMode("login");});
(async()=>{const {data:{session}}=await supabase.auth.getSession();if(session?.user){setUserUI(session.user);$("auth").classList.add("hide");$("start").classList.remove("hide");}})();
supabase.auth.onAuthStateChange((e,s)=>{if(s?.user)setUserUI(s.user);else clearUserUI();});

let ac=null;
function beep(f,dur,type="square",vol=.12,slide=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),ac.currentTime+dur);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+dur);}
const sfx={shot:()=>{beep(520,.12,"sawtooth",.15,-420);beep(120,.1,"square",.12,-60);},hit:()=>beep(900,.08,"triangle",.14),down:()=>{beep(300,.25,"sawtooth",.15,-200);beep(700,.1,"triangle",.12);},empty:()=>beep(200,.04,"square",.08),reload:()=>{beep(300,.06,"square",.1);setTimeout(()=>beep(450,.06,"square",.1),220);},win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.2,"triangle",.15),i*140)),lose:()=>[300,240,180].forEach((f,i)=>setTimeout(()=>beep(f,.3,"sawtooth",.15),i*200)),chest:()=>{beep(180,.08,"triangle",.1);setTimeout(()=>beep(320,.12,"triangle",.12),120);setTimeout(()=>beep(520,.18,"sine",.14),280);},loot:()=>[440,554,659].forEach((f,i)=>setTimeout(()=>beep(f,.15,"triangle",.12),i*90))};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(_){}};

let model=null,detecting=false,lastDetect=0,tracks=[],nextId=1;
const DETECT_EVERY=90,MAX_HP=100,MAX_SHIELD=100;
function mapBox(b){const vw=video.videoWidth,vh=video.videoHeight,s=Math.max(W/vw,H/vh),ox=(W-vw*s)/2,oy=(H-vh*s)/2;return{x:b[0]*s+ox,y:b[1]*s+oy,w:b[2]*s,h:b[3]*s};}
async function detect(now){if(!model||detecting||!video.videoWidth||now-lastDetect<DETECT_EVERY)return;detecting=true;lastDetect=now;try{const preds=await model.detect(video,10,0.45);mergeTracks(preds.filter(p=>p.class==="person").map(p=>mapBox(p.bbox)),performance.now());}catch(_){}detecting=false;}
function mergeTracks(boxes,t){const used=new Set();for(const b of boxes){const cx=b.x+b.w/2,cy=b.y+b.h/2;let best=null,bd=1e9;for(const tr of tracks){if(used.has(tr))continue;const d=Math.hypot(tr.x+tr.w/2-cx,tr.y+tr.h/2-cy);if(d<bd&&d<Math.max(tr.w,tr.h)*0.7){bd=d;best=tr;}}if(best){used.add(best);best.x+=(b.x-best.x)*.6;best.y+=(b.y-best.y)*.6;best.w+=(b.w-best.w)*.6;best.h+=(b.h-best.h)*.6;best.seen=t;}else tracks.push({id:nextId++,...b,seen:t,downedUntil:0,hitT:0,hp:MAX_HP,maxHp:MAX_HP,shield:MAX_SHIELD,maxShield:MAX_SHIELD});}tracks=tracks.filter(tr=>t-tr.seen<(tr.downedUntil>t?2500:600));}

const GOAL=3,TIME=60,AIM_DIST=10,OPEN_TIME=3.0;
let state="menu",ammo,maxAmmo,score,downed,shots,hits,reloadT,recoil,flash,timeLeft,lastT,floaters,particles,hitMarker=0,currentDamage=12,currentPierce=0;
let chests=[],chestFocus=null,chestProgress=0,lastChestSpawn=0,lootToast=null,lootToastT=0;

function clearChests(){for(const c of chests){if(c.mesh&&scene3)scene3.remove(c.mesh);}chests=[];chestFocus=null;chestProgress=0;}
function makeChestMesh(){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.18,0.2),chestMat);body.position.y=0.09;const lid=new THREE.Mesh(new THREE.BoxGeometry(0.29,0.06,0.21),chestLidMat);lid.position.set(0,0.20,0);lid.name="lid";const lock=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.05,0.03),new THREE.MeshStandardMaterial({color:0xffd24a,metalness:.9,roughness:.25}));lock.position.set(0,0.14,0.11);const glow=new THREE.PointLight(0xffc44d,0.6,1.5);glow.position.set(0,0.2,0);g.add(body,lid,lock,glow);g.scale.setScalar(1.15);return g;}
function spawnChest(forceAngle){if(!R3||!scene3||!cam3)return;if(chests.filter(c=>!c.opened).length>=4)return;const yaw=(typeof forceAngle==="number"?forceAngle:(Math.random()-0.5)*1.6);const pitch=(Math.random()-0.5)*0.35;const dist=2.2+Math.random()*1.4;const mesh=makeChestMesh();const dir=new THREE.Vector3(Math.sin(yaw),Math.sin(pitch)*0.6,-Math.cos(yaw)).normalize();const pos=cam3.position.clone().add(dir.multiplyScalar(dist));pos.y=cam3.position.y-1.15;mesh.position.copy(pos);mesh.lookAt(cam3.position.x,mesh.position.y,cam3.position.z);scene3.add(mesh);chests.push({mesh,opened:false,openAnim:0,spawnT:performance.now(),bob:Math.random()*6.28,worldPos:pos.clone()});lastChestSpawn=performance.now();}
function rollLoot(){if(matchEquipped==="fists"||!matchInventory.includes("pistol"))return{type:"weapon",id:"pistol",label:"Pistola 🔫"};const pool=[];for(const id of inventory){if(id==="fists")continue;if(!matchInventory.includes(id))pool.push({type:"weapon",id,label:(WEAPONS[id]?.icon||"")+" "+(WEAPONS[id]?.name||id)});}pool.push({type:"ammo",label:"+ munizioni complete"});pool.push({type:"score",pts:40,label:"+40 punti"});if(Math.random()<0.35)pool.push({type:"score",pts:80,label:"+80 punti bonus"});if(Math.random()<0.25){const rares=["smg","rifle","laser","plasma"].filter(id=>!matchInventory.includes(id));if(rares.length){const id=rares[Math.floor(Math.random()*rares.length)];pool.push({type:"weapon",id,label:"★ "+(WEAPONS[id]?.name||id),temp:true});}}return pool[Math.floor(Math.random()*pool.length)];}
function applyLoot(loot){if(loot.type==="weapon"&&WEAPONS[loot.id]){if(!matchInventory.includes(loot.id))matchInventory.push(loot.id);matchEquipped=loot.id;const w=getWeapon();maxAmmo=w.ammo;ammo=maxAmmo;currentDamage=w.damage;currentPierce=w.shieldPierce||0;applyGunStyle();if(!inventory.includes(loot.id)&&!loot.temp){inventory.push(loot.id);saveInventory();}}else if(loot.type==="ammo"){ammo=maxAmmo;}else if(loot.type==="score"){score+=(loot.pts||40);}lootToast=loot.label;lootToastT=2.4;sfx.loot();vib([30,40,30]);floaters.push({x:W/2,y:H*0.38,t:0,txt:loot.label});}
function openChest(c){if(c.opened)return;c.opened=true;c.openAnim=0.001;sfx.chest();vib(40);const loot=rollLoot();applyLoot(loot);spark(W/2,H/2,"#ffd24a",22);setTimeout(()=>{if(c.mesh&&scene3){scene3.remove(c.mesh);}chests=chests.filter(x=>x!==c);},1600);}
function updateChests(dt){if(state!=="play"||!R3)return;const now=performance.now();if(now-lastChestSpawn>3500&&chests.filter(c=>!c.opened).length<3)spawnChest();let best=null,bestD=120;const aimX=W/2,aimY=H/2;for(const c of chests){if(!c.mesh)continue;c.bob+=dt;c.mesh.position.y=c.worldPos.y+Math.sin(c.bob*2.1)*0.03;c.mesh.rotation.y+=dt*0.35;if(c.opened){c.openAnim=Math.min(1,c.openAnim+dt*1.4);const lid=c.mesh.getObjectByName("lid");if(lid){lid.rotation.x=-c.openAnim*1.35;lid.position.z=-0.04*c.openAnim;}}const v=c.mesh.position.clone().project(cam3);const sx=(v.x*0.5+0.5)*W,sy=(-v.y*0.5+0.5)*H;c.sx=sx;c.sy=sy;c.onScreen=v.z<1&&sx>-40&&sx<W+40&&sy>-40&&sy<H+40;if(!c.opened&&c.onScreen){const d=Math.hypot(sx-aimX,sy-aimY);if(d<bestD){bestD=d;best=c;}}}if(best){chestFocus=best;chestProgress=Math.min(1,chestProgress+dt/OPEN_TIME);if(chestProgress>=1){openChest(best);chestProgress=0;chestFocus=null;}}else{chestFocus=null;chestProgress=Math.max(0,chestProgress-dt*1.6);}if(lootToastT>0)lootToastT-=dt;}

function newGame(){matchInventory=[];matchEquipped="fists";const w=getWeapon();maxAmmo=w.ammo;ammo=maxAmmo;currentDamage=w.damage;currentPierce=w.shieldPierce||0;score=0;downed=0;shots=0;hits=0;reloadT=0;recoil=0;flash=0;timeLeft=TIME;floaters=[];particles=[];tracks=[];chestProgress=0;chestFocus=null;lootToast=null;lootToastT=0;clearChests();state="play";applyGunStyle();setTimeout(()=>{spawnChest(-0.55);spawnChest(0.55);},3200);lastChestSpawn=performance.now();}
function end(win){state="over";(win?sfx.win:sfx.lose)();$("fire").classList.add("hide");$("reload").classList.add("hide");$("endTitle").textContent=win?"VICTORY":"TIME UP";$("endTitle").style.color=win?"#5fd0ff":"#ff6a5f";const acc=shots?Math.round(hits/shots*100):0;const username=currentUser?.user_metadata?.username||currentUser?.email?.split("@")[0]||"";const unlocked=unlockCheck(score);let unlockText=unlocked.length?`<br><span style="color:#5fd0ff">Nuove armi: ${unlocked.join(", ")}</span>`:"";$("endStats").innerHTML=`Eliminati: <b>${downed}/${GOAL}</b> · Punti: <b>${score}</b> · Precisione: <b>${acc}%</b>${username?` · <b>@${username}</b>`:""}${unlockText}`;$("end").classList.remove("hide");clearChests();}
function startReload(){if(matchEquipped==="fists")return;if(reloadT>0||ammo===maxAmmo||state!=="play")return;reloadT=1.1;sfx.reload();}
function spark(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*220;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:.4+Math.random()*.3,col});}}

function fire(){if(state!=="play"||reloadT>0)return;if(matchEquipped==="fists"){shots++;sfx.shot();vib(10);const cx=W/2,cy=H/2,now=performance.now();let target=null;for(const t of tracks){if(cx>=t.x&&cx<=t.x+t.w&&cy>=t.y&&cy<=t.y+t.h&&t.downedUntil<=now){if(!target||t.w*t.h<target.w*target.h)target=t;}}if(target){hits++;hitMarker=.25;target.hitT=.25;sfx.hit();spark(cx,cy,"#ffd24a",6);target.hp-=currentDamage;if(target.hp<=0){target.hp=0;target.downedUntil=now+4000;downed++;score+=100;sfx.down();vib(50);floaters.push({x:cx,y:cy-40,t:0,txt:"+100"});spark(cx,cy,"#5fd0ff",18);if(downed>=GOAL)setTimeout(()=>end(true),700);}else{score+=10;floaters.push({x:cx,y:cy-40,t:0,txt:"+10"});}}return;}if(ammo<=0){sfx.empty();startReload();return;}ammo--;shots++;recoil=1;flash=.08;sfx.shot();vib(15);spawnBullet();const cx=W/2,cy=H/2,now=performance.now();let target=null;for(const t of tracks){if(cx>=t.x&&cx<=t.x+t.w&&cy>=t.y&&cy<=t.y+t.h&&t.downedUntil<=now){if(!target||t.w*t.h<target.w*target.h)target=t;}}if(target){hits++;hitMarker=.25;target.hitT=.25;sfx.hit();spark(cx,cy,"#ffd24a",10);let dmg=currentDamage,shieldDmg=dmg*(1-currentPierce),hpDmg=dmg*currentPierce;if(target.shield>0){const abs=Math.min(target.shield,shieldDmg);target.shield-=abs;shieldDmg-=abs;}hpDmg+=shieldDmg;target.hp-=hpDmg;if(target.hp<=0){target.hp=0;target.downedUntil=now+4000;downed++;score+=100;sfx.down();vib(50);floaters.push({x:cx,y:cy-40,t:0,txt:"+100"});spark(cx,cy,"#5fd0ff",26);if(downed>=GOAL)setTimeout(()=>end(true),700);}else{score+=20;floaters.push({x:cx,y:cy-40,t:0,txt:"+20"});}}if(ammo===0)setTimeout(startReload,250);}

function init3D(){if(R3||!window.THREE)return;R3=new THREE.WebGLRenderer({canvas:$("g"),alpha:true,antialias:true});R3.setPixelRatio(Math.min(devicePixelRatio||1,2));R3.setClearColor(0x000000,0);scene3=new THREE.Scene();cam3=new THREE.PerspectiveCamera(62,1,0.01,100);scene3.add(cam3);scene3.add(new THREE.HemisphereLight(0xdfe8ff,0x202530,1.1));const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(1,2,1);scene3.add(key);const rim=new THREE.DirectionalLight(0x6f9bff,.8);rim.position.set(-2,0,-1);scene3.add(rim);metalMat=new THREE.MeshStandardMaterial({color:0x4b505d,metalness:.85,roughness:.35});darkMat=new THREE.MeshStand
