(()=>{
"use strict";
const $=id=>document.getElementById(id);
const cv=$("c"),ctx=cv.getContext("2d"),video=$("cam");
let W=0,H=0;
// 3D vars declared early to avoid TDZ when resize() runs at boot
let R3=null,scene3,cam3,gunG,slideG,flashMesh,flashLight,bullets3=[],metalMat,darkMat;
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);resize3D();}
addEventListener("resize",resize);resize();

const SUPABASE_URL="https://iwvryguczimqlaeihxol.supabase.co";
const SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3dnJ5Z3VjemltcWxhZWloeG9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTU5MTksImV4cCI6MjExMzE5MTkxOX0.w8duBP7J4NMd9P_ibev8I5c3dmowGbB0qoQ8ASgsi-I";
const supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);

const WEAPONS={
  pistol:{id:"pistol",name:"Pistola",icon:"🔫",damage:35,ammo:12,shieldPierce:0,unlockScore:0,desc:"Standard",style:"pistol",ammoLabel:"9mm",ammoColor:"#ffd24a",bulletColor:0xfff1a8,gunColor:0x4b505d},
  rifle:{id:"rifle",name:"Fucile",icon:"🔫",damage:55,ammo:8,shieldPierce:0,unlockScore:150,desc:"Alto danno",style:"rifle",ammoLabel:"5.56 NATO",ammoColor:"#d4a017",bulletColor:0xffcc44,gunColor:0x3a4555},
  smg:{id:"smg",name:"Mitra",icon:"⚡",damage:28,ammo:20,shieldPierce:0,unlockScore:300,desc:"Tante munizioni",style:"smg",ammoLabel:"9mm HP",ammoColor:"#e8e8e8",bulletColor:0xffe8a0,gunColor:0x555c6c},
  laser:{id:"laser",name:"Laser",icon:"💠",damage:40,ammo:10,shieldPierce:0.5,unlockScore:500,desc:"Penetra 50% scudo",style:"laser",ammoLabel:"Cella Energia",ammoColor:"#5fd0ff",bulletColor:0x5fd0ff,gunColor:0x1a3a5c},
  plasma:{id:"plasma",name:"Plasma",icon:"🔥",damage:70,ammo:6,shieldPierce:0.3,unlockScore:800,desc:"Danno devastante",style:"plasma",ammoLabel:"Nucleo Plasma",ammoColor:"#ff6a2a",bulletColor:0xff6a2a,gunColor:0x6a3018}
};
let inventory=["pistol"],equippedWeapon="pistol",totalScore=0;
function getWeapon(){return WEAPONS[equippedWeapon]||WEAPONS.pistol;}
function loadInventoryFromUser(user){const meta=user?.user_metadata||{};inventory=Array.isArray(meta.inventory)&&meta.inventory.length?meta.inventory:["pistol"];equippedWeapon=meta.equippedWeapon&&WEAPONS[meta.equippedWeapon]?meta.equippedWeapon:"pistol";totalScore=typeof meta.totalScore==="number"?meta.totalScore:0;Object.values(WEAPONS).forEach(w=>{if(totalScore>=w.unlockScore&&!inventory.includes(w.id))inventory.push(w.id);});updateEquippedInfo();applyGunStyle();}
async function saveInventory(){if(!currentUser)return;try{await supabase.auth.updateUser({data:{inventory,equippedWeapon,totalScore}});}catch(e){}}
function unlockCheck(scoreGained){totalScore+=scoreGained;let unlocked=[];Object.values(WEAPONS).forEach(w=>{if(totalScore>=w.unlockScore&&!inventory.includes(w.id)){inventory.push(w.id);unlocked.push(w.name);}});saveInventory();return unlocked;}
function updateEquippedInfo(){const w=getWeapon();$("equippedInfo").innerHTML=`Arma: ${w.icon} ${w.name} · Danno ${w.damage} · <span style="color:${w.ammoColor}">${w.ammoLabel}</span>`;}
function renderInventory(){const list=$("invList");list.innerHTML="";Object.values(WEAPONS).forEach(w=>{const owned=inventory.includes(w.id),equipped=equippedWeapon===w.id;const div=document.createElement("div");div.className="inv-item"+(equipped?" equipped":"")+(!owned?" inv-locked":"");div.innerHTML=`<div class="icon">${w.icon}</div><div class="info"><div class="name">${w.name}${equipped?" ✓":""}</div><div class="stats">Danno ${w.damage} · Munizioni ${w.ammo}</div><div class="stats" style="color:${w.ammoColor}">Munizione: <b>${w.ammoLabel}</b></div><div class="stats">${owned?w.desc:"Sblocca a "+w.unlockScore+" punti"}</div></div><button type="button">${!owned?"🔒":equipped?"Equipaggiata":"Equipaggia"}</button>`;const btn=div.querySelector("button");if(owned&&!equipped)btn.addEventListener("click",()=>{equippedWeapon=w.id;saveInventory();updateEquippedInfo();applyGunStyle();renderInventory();});list.appendChild(div);});}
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
function switchAuthMode(mode){
  authMode=mode;
  window.__authMode=mode;
  $("tabRegister").classList.toggle("active",mode==="register");
  $("tabLogin").classList.toggle("active",mode==="login");
  $("authSubmit").textContent=mode==="register"?"Crea Account":"Accedi";
  $("username").style.display=mode==="register"?"block":"none";
  $("avatarSection").style.display=mode==="register"?"block":"none";
  showAuthMsg("");
}
window.__switchAuth=switchAuthMode;
$("tabRegister").onclick=()=>switchAuthMode("register");
$("tabLogin").onclick=()=>switchAuthMode("login");
$("tabRegister").ontouchend=(e)=>{e.preventDefault();switchAuthMode("register");};
$("tabLogin").ontouchend=(e)=>{e.preventDefault();switchAuthMode("login");};

async function doAuth(){
  const username=$("username").value.trim();
  const email=$("email").value.trim().toLowerCase();
  const password=$("password").value;
  $("authSubmit").disabled=true;
  showAuthMsg("Attendi...",false);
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
      setUserUI(data.user);
      showAuthMsg("Accesso ok!",false);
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
const sfx={shot:()=>{beep(520,.12,"sawtooth",.15,-420);beep(120,.1,"square",.12,-60);},hit:()=>beep(900,.08,"triangle",.14),down:()=>{beep(300,.25,"sawtooth",.15,-200);beep(700,.1,"triangle",.12);},empty:()=>beep(200,.04,"square",.08),reload:()=>{beep(300,.06,"square",.1);setTimeout(()=>beep(450,.06,"square",.1),220);},win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.2,"triangle",.15),i*140)),lose:()=>[300,240,180].forEach((f,i)=>setTimeout(()=>beep(f,.3,"sawtooth",.15),i*200))};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(_){}};

let model=null,detecting=false,lastDetect=0,tracks=[],nextId=1;
const DETECT_EVERY=90,MAX_HP=100,MAX_SHIELD=100;
function mapBox(b){const vw=video.videoWidth,vh=video.videoHeight,s=Math.max(W/vw,H/vh),ox=(W-vw*s)/2,oy=(H-vh*s)/2;return{x:b[0]*s+ox,y:b[1]*s+oy,w:b[2]*s,h:b[3]*s};}
async function detect(now){if(!model||detecting||!video.videoWidth||now-lastDetect<DETECT_EVERY)return;detecting=true;lastDetect=now;try{const preds=await model.detect(video,10,0.45);mergeTracks(preds.filter(p=>p.class==="person").map(p=>mapBox(p.bbox)),performance.now());}catch(_){}detecting=false;}
function mergeTracks(boxes,t){const used=new Set();for(const b of boxes){const cx=b.x+b.w/2,cy=b.y+b.h/2;let best=null,bd=1e9;for(const tr of tracks){if(used.has(tr))continue;const d=Math.hypot(tr.x+tr.w/2-cx,tr.y+tr.h/2-cy);if(d<bd&&d<Math.max(tr.w,tr.h)*0.7){bd=d;best=tr;}}if(best){used.add(best);best.x+=(b.x-best.x)*.6;best.y+=(b.y-best.y)*.6;best.w+=(b.w-best.w)*.6;best.h+=(b.h-best.h)*.6;best.seen=t;}else tracks.push({id:nextId++,...b,seen:t,downedUntil:0,hitT:0,hp:MAX_HP,maxHp:MAX_HP,shield:MAX_SHIELD,maxShield:MAX_SHIELD});}tracks=tracks.filter(tr=>t-tr.seen<(tr.downedUntil>t?2500:600));}

const GOAL=3,TIME=60,AIM_DIST=10;
let state="menu",ammo,maxAmmo,score,downed,shots,hits,reloadT,recoil,flash,timeLeft,lastT,floaters,particles,hitMarker=0,currentDamage=35,currentPierce=0;

function newGame(){const w=getWeapon();maxAmmo=w.ammo;ammo=maxAmmo;currentDamage=w.damage;currentPierce=w.shieldPierce||0;score=0;downed=0;shots=0;hits=0;reloadT=0;recoil=0;flash=0;timeLeft=TIME;floaters=[];particles=[];tracks=[];state="play";applyGunStyle();}
function end(win){state="over";(win?sfx.win:sfx.lose)();$("fire").classList.add("hide");$("reload").classList.add("hide");$("endTitle").textContent=win?"VICTORY":"TIME UP";$("endTitle").style.color=win?"#5fd0ff":"#ff6a5f";const acc=shots?Math.round(hits/shots*100):0;const username=currentUser?.user_metadata?.username||currentUser?.email?.split("@")[0]||"";const unlocked=unlockCheck(score);let unlockText=unlocked.length?`<br><span style="color:#5fd0ff">Nuove armi: ${unlocked.join(", ")}</span>`:"";$("endStats").innerHTML=`Eliminati: <b>${downed}/${GOAL}</b> · Punti: <b>${score}</b> · Precisione: <b>${acc}%</b>${username?` · <b>@${username}</b>`:""}${unlockText}`;$("end").classList.remove("hide");}
function startReload(){if(reloadT>0||ammo===maxAmmo||state!=="play")return;reloadT=1.1;sfx.reload();}
function spark(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*220;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:.4+Math.random()*.3,col});}}

function fire(){
  if(state!=="play"||reloadT>0)return;
  if(ammo<=0){sfx.empty();startReload();return;}
  ammo--;shots++;recoil=1;flash=.08;sfx.shot();vib(15);spawnBullet();
  const cx=W/2,cy=H/2,now=performance.now();
  let target=null;
  for(const t of tracks){if(cx>=t.x&&cx<=t.x+t.w&&cy>=t.y&&cy<=t.y+t.h&&t.downedUntil<=now){if(!target||t.w*t.h<target.w*target.h)target=t;}}
  if(target){
    hits++;hitMarker=.25;target.hitT=.25;sfx.hit();spark(cx,cy,"#ffd24a",10);
    let dmg=currentDamage,shieldDmg=dmg*(1-currentPierce),hpDmg=dmg*currentPierce;
    if(target.shield>0){const abs=Math.min(target.shield,shieldDmg);target.shield-=abs;shieldDmg-=abs;}
    hpDmg+=shieldDmg;target.hp-=hpDmg;
    if(target.hp<=0){target.hp=0;target.downedUntil=now+4000;downed++;score+=100;sfx.down();vib(50);floaters.push({x:cx,y:cy-40,t:0,txt:"+100"});spark(cx,cy,"#5fd0ff",26);if(downed>=GOAL)setTimeout(()=>end(true),700);}
    else{score+=20;floaters.push({x:cx,y:cy-40,t:0,txt:"+20"});}
  }
  if(ammo===0)setTimeout(startReload,250);
}

function init3D(){
  if(R3||!window.THREE)return;
  R3=new THREE.WebGLRenderer({canvas:$("g"),alpha:true,antialias:true});
  R3.setPixelRatio(Math.min(devicePixelRatio||1,2));
  R3.setClearColor(0x000000,0);
  scene3=new THREE.Scene();
  cam3=new THREE.PerspectiveCamera(62,1,0.01,100);
  scene3.add(cam3);
  scene3.add(new THREE.HemisphereLight(0xdfe8ff,0x202530,1.1));
  const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(1,2,1);scene3.add(key);
  const rim=new THREE.DirectionalLight(0x6f9bff,.8);rim.position.set(-2,0,-1);scene3.add(rim);
  metalMat=new THREE.MeshStandardMaterial({color:0x4b505d,metalness:.85,roughness:.35});
  darkMat=new THREE.MeshStandardMaterial({color:0x15171d,metalness:.6,roughness:.55});
  const grip=new THREE.MeshStandardMaterial({color:0x1c1d22,metalness:.1,roughness:.9});
  const dot=new THREE.MeshBasicMaterial({color:0xff9a3a});
  const box=(w,h,d,m,x,y,z,rx=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.x=rx;return o;};
  gunG=new THREE.Group();
  gunG.add(box(.032,.03,.17,darkMat,0,0,0));
  gunG.add(box(.034,.09,.045,grip,0,-.058,.062,.22));
  gunG.add(box(.006,.05,.03,darkMat,0,-.03,-.01));
  gunG.add(box(.01,.012,.014,metalMat,0,-.016,.02));
  slideG=new THREE.Group();
  slideG.add(box(.038,.04,.2,metalMat,0,.035,-.015));
  slideG.add(box(.039,.006,.2,darkMat,0,.017,-.015));
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.03,16),darkMat);
  barrel.rotation.x=Math.PI/2;barrel.position.set(0,.035,-.12);slideG.add(barrel);
  slideG.add(box(.006,.012,.01,darkMat,0,.061,-.1));
  slideG.add(box(.003,.006,.004,dot,0,.062,-.104));
  slideG.add(box(.01,.012,.01,darkMat,-.011,.061,.07));
  slideG.add(box(.01,.012,.01,darkMat,.011,.061,.07));
  gunG.add(slideG);
  flashMesh=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  flashMesh.position.set(0,.035,-.15);gunG.add(flashMesh);
  flashLight=new THREE.PointLight(0xffb060,0,1.2);flashLight.position.set(0,.04,-.16);gunG.add(flashLight);
  gunG.scale.setScalar(2.1);
  cam3.add(gunG);
  resize3D();
  applyGunStyle();
}
function applyGunStyle(){
  if(!metalMat)return;
  const w=getWeapon();
  metalMat.color.setHex(w.gunColor||0x4b505d);
  if(flashMesh)flashMesh.material.color.setHex(w.bulletColor||0xffd27a);
  if(flashLight)flashLight.color.setHex(w.bulletColor||0xffb060);
  if(gunG){const sc=w.style==="rifle"?2.4:w.style==="smg"?1.9:w.style==="laser"?2.0:w.style==="plasma"?2.2:2.1;gunG.scale.setScalar(sc);}
}
function resize3D(){if(!R3)return;R3.setSize(W,H,false);cam3.aspect=W/H;cam3.updateProjectionMatrix();}
function spawnBullet(){
  if(!R3)return;
  const w=getWeapon();
  scene3.updateMatrixWorld(true);
  const from=new THREE.Vector3(0,.04,-.15);gunG.localToWorld(from);
  const to=new THREE.Vector3(0,0,-AIM_DIST);
  const g=new THREE.Group();
  const col=w.bulletColor||0xfff1a8;
  const core=new THREE.Mesh(new THREE.SphereGeometry(w.style==="plasma"?0.05:0.03,12,12),new THREE.MeshBasicMaterial({color:col}));
  const trail=new THREE.Mesh(new THREE.CylinderGeometry(w.style==="laser"?0.02:0.012,0.002,w.style==="laser"?2.2:1.6,8,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}));
  trail.rotation.x=Math.PI/2;trail.position.z=w.style==="laser"?1.1:.8;
  const halo=new THREE.Mesh(new THREE.SphereGeometry(w.style==="plasma"?0.1:0.07,12,12),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));
  g.add(core,trail,halo);
  g.position.copy(from);g.lookAt(to);
  scene3.add(g);
  bullets3.push({g,from,to,t:0,dur:w.style==="laser"?0.22:0.32});
}
function update3D(dt){
  if(!R3)return;
  const t=performance.now()/1000;
  const reloadK=reloadT>0?Math.sin(Math.min(1,(1.1-reloadT)/1.1)*Math.PI):0;
  gunG.position.set(.17+Math.sin(t*1.3)*.002,-.16+Math.sin(t*2.1)*.002-reloadK*.12,-.42+recoil*.07);
  gunG.rotation.set(.04+recoil*.28+reloadK*.6,.07,-reloadK*.35+Math.sin(t*1.1)*.004);
  slideG.position.z=recoil*.05*(reloadK>0?0:1)+(reloadK>0?.03*Math.sin(reloadK*Math.PI):0);
  flashMesh.material.opacity=flash>0?1:0;flashMesh.rotation.z=Math.random()*6;flashMesh.scale.setScalar(.7+Math.random()*.6);
  flashLight.intensity=flash>0?4:0;
  for(const b of bullets3){b.t+=dt;const p=Math.min(1,b.t/b.dur),e=p*p*.6+p*.4;b.g.position.lerpVectors(b.from,b.to,e);b.g.scale.setScalar(1-.55*e);if(p>=1){scene3.remove(b.g);b.dead=true;}}
  bullets3=bullets3.filter(b=>!b.dead);
  R3.render(scene3,cam3);
}

function frame(ts){
  const dt=Math.min(.05,(ts-(lastT||ts))/1000);lastT=ts;
  ctx.clearRect(0,0,W,H);
  if(state!=="menu"){
    detect(ts);
    if(state==="play"){timeLeft-=dt;if(timeLeft<=0){timeLeft=0;end(false);}if(reloadT>0){reloadT-=dt;if(reloadT<=0){ammo=maxAmmo;reloadT=0;}}}
    recoil=Math.max(0,recoil-dt*7);flash=Math.max(0,flash-dt);hitMarker=Math.max(0,hitMarker-dt);
    drawTracks(dt);drawFx(dt);update3D(dt);drawHud();
  }
  requestAnimationFrame(frame);
}
function drawBar(x,y,w,h,ratio,color,bg){ctx.fillStyle=bg||"rgba(0,0,0,.55)";ctx.fillRect(x,y,w,h);ctx.fillStyle=color;ctx.fillRect(x,y,Math.max(0,w*Math.min(1,Math.max(0,ratio))),h);ctx.strokeStyle="rgba(255,255,255,.35)";ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);}
function drawTracks(dt){const now=performance.now(),cx=W/2,cy=H/2;for(const t of tracks){t.hitT=Math.max(0,(t.hitT||0)-dt);const down=t.downedUntil>now,over=cx>=t.x&&cx<=t.x+t.w&&cy>=t.y&&cy<=t.y+t.h&&!down;const col=down?"#5fd0ff":over?"#ff3b30":"rgba(255,255,255,.75)";ctx.save();ctx.strokeStyle=col;ctx.lineWidth=over?4:2;if(t.hitT>0){ctx.fillStyle="rgba(255,60,50,.28)";ctx.fillRect(t.x,t.y,t.w,t.h);}if(down){ctx.fillStyle="rgba(40,120,255,.25)";ctx.fillRect(t.x,t.y,t.w,t.h);}const L=Math.min(t.w,t.h)*.2;ctx.beginPath();for(const [x,y,sx,sy] of [[t.x,t.y,1,1],[t.x+t.w,t.y,-1,1],[t.x,t.y+t.h,1,-1],[t.x+t.w,t.y+t.h,-1,-1]]){ctx.moveTo(x+sx*L,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*L);}ctx.stroke();if(!down){const barW=Math.max(40,Math.min(t.w*.85,120)),barH=6,barX=t.x+(t.w-barW)/2,barY=t.y-22;drawBar(barX,barY,barW,barH,t.shield/t.maxShield,"#3b82f6","rgba(0,0,0,.5)");drawBar(barX,barY+barH+3,barW,barH,t.hp/t.maxHp,"#22c55e","rgba(0,0,0,.5)");}ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.fillStyle=col;if(down||over)ctx.fillText(down?"OUT":"TARGET",t.x+t.w/2,t.y-28);ctx.restore();}}
function drawFx(dt){for(const p of particles){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;}particles=particles.filter(p=>p.t<p.life);for(const p of particles){ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.col;ctx.fillRect(p.x,p.y,4,4);}ctx.globalAlpha=1;for(const f of floaters)f.t+=dt;floaters=floaters.filter(f=>f.t<.8);ctx.font="bold 22px system-ui";ctx.textAlign="center";for(const f of floaters){ctx.globalAlpha=1-f.t/.8;ctx.fillStyle="#ffe27a";ctx.fillText(f.txt,f.x,f.y-f.t*60);}ctx.globalAlpha=1;}
function drawHud(){const m=18,w=getWeapon();ctx.shadowColor="#000";ctx.shadowBlur=6;ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 26px system-ui";ctx.fillText(String(Math.ceil(timeLeft)),W/2,36);ctx.font="bold 13px system-ui";ctx.fillText(`ELIMINATI ${downed}/${GOAL} · ${score} PT`,W/2,56);ctx.textAlign="right";ctx.font="bold 26px system-ui";ctx.fillText(reloadT>0?"RICARICA…":`${ammo} / ${maxAmmo}`,W-m,36);ctx.font="bold 13px system-ui";ctx.fillStyle=w.ammoColor;ctx.fillText(`${w.icon} ${w.name}`,W-m,54);ctx.font="bold 12px system-ui";ctx.fillText(w.ammoLabel,W-m,70);ctx.fillStyle="#fff";if(!model){ctx.textAlign="left";ctx.font="bold 13px system-ui";ctx.fillText("Carico rilevamento…",m,30);}ctx.shadowBlur=0;ctx.strokeStyle=hitMarker>0?"#ff3b30":"rgba(255,255,255,.9)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(W/2,H/2,16,0,7);ctx.moveTo(W/2-26,H/2);ctx.lineTo(W/2-8,H/2);ctx.moveTo(W/2+8,H/2);ctx.lineTo(W/2+26,H/2);ctx.moveTo(W/2,H/2-26);ctx.lineTo(W/2,H/2-8);ctx.moveTo(W/2,H/2+8);ctx.lineTo(W/2,H/2+26);ctx.stroke();}

async function startCamera(){try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});video.srcObject=s;await video.play();return true;}catch(_){return false;}}
async function loadModel(){try{if(!window.cocoSsd)return false;await tf.ready();model=await cocoSsd.load({base:"lite_mobilenet_v2"});return true;}catch(_){return false;}}
async function boot(){$("go").disabled=true;$("note").textContent="Avvio camera e rilevamento…";try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();}catch(_){}init3D();const cam=await startCamera();if(!cam){$("note").textContent="Camera non disponibile (serve HTTPS)";$("go").disabled=false;return;}try{await document.documentElement.requestFullscreen();screen.orientation?.lock?.("landscape").catch(()=>{});}catch(_){}const ok=await loadModel();if(!ok){$("note").textContent="Modello non caricato (serve internet)";$("go").disabled=false;return;}$("start").classList.add("hide");$("end").classList.add("hide");$("inventory").classList.add("hide");$("fire").classList.remove("hide");$("reload").classList.remove("hide");$("go").disabled=false;newGame();}
$("go").addEventListener("click",boot);
$("again").addEventListener("click",()=>{$("end").classList.add("hide");$("fire").classList.remove("hide");$("reload").classList.remove("hide");newGame();});
const press=(id,fn)=>$(id).addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();fn();});
press("fire",fire);press("reload",startReload);
addEventListener("keydown",e=>{if(e.code==="Space"){e.preventDefault();fire();}if(e.code==="KeyR")startReload();});
document.addEventListener("touchmove",e=>{if(state==="play")e.preventDefault();},{passive:false});
requestAnimationFrame(frame);
})();
