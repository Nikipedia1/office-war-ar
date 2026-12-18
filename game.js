(()=>{Promise.all([0,1,2].map(i=>fetch("./p"+i+".js.txt").then(r=>r.text()))).then(parts=>{(0,eval)(parts.join(""));}).catch(e=>{console.error(e);alert(e.message);});})();
