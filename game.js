(()=>{Promise.all([
  fetch("game.part1.js").then(r=>{if(!r.ok)throw new Error("part1 "+r.status);return r.text();}),
  fetch("game.part2.js").then(r=>{if(!r.ok)throw new Error("part2 "+r.status);return r.text();})
]).then(([a,b])=>{(0,eval)(a+b);}).catch(e=>{
  console.error(e);
  const d=document.createElement("div");
  d.style.cssText="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#111;color:#ff6a5f;padding:24px;text-align:center;z-index:9999;font:16px system-ui";
  d.textContent="Errore caricamento: "+e.message;
  document.body.appendChild(d);
});})();
