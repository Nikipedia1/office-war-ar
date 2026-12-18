(()=>{
"use strict";
const $=id=>document.getElementById(id);
const cv=$("c"),ctx=cv.getContext("2d"),video=$("cam");
let W=0,H=0;
// 3D vars declared early to avoid TDZ when resize() runs at boot
let R3=null,scene3,cam3,gunG,slideG,flashMesh,flashLight,bullets3=[],metalMat,darkMat;
let chestGroup=null,chestMat=null,chestLidMat=null;
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);resize3D();}
addEventListener("resize",resize);resize();

const SUPABASE_URL="https://iwvryguczimqlaeihxol.supabase.co";
const SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3dnJ5Z3VjemltcWxhZWloeG9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MTU5MTksImV4cCI6MjExMzE5MTkxOX0.w8duBP7J4NMd9P_ibev8I5c3dmowGbB0qoQ8ASgsi-I";
const supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);

// FULL FILE LOADED FROM WORKSPACE - see artifacts/game.js
console.error('INCOMPLETE_PUSH');
})();
