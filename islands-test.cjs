const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
{
function check(x,msg){if(!x)throw Error(msg)}
begin();openView('World');check(panel.innerHTML.includes('Islands'),'menu');
openView('Islands');check(panel.innerHTML.includes('Divided control'),'split islands');
const ports=()=>S.R.filter(r=>r.island);
function checkPorts(){
 check(ports().length===6&&S.extension.length===4,'port count '+S.seed);
 const all=new Set(ports().map(r=>r.id));
 for(const r of ports()){
  check(G.land[r.id].coast&&itinerary(S.N[3],r.id,true).water,'sea approach');
  for(const e of G.adj[r.id])check(e.sea||S.R[e.r].island===r.island,'mainland bridge')
 }
 check(S.routes.filter(t=>t.sea&&(all.has(t.a)||all.has(t.b))).length===4,'concessions')
}
checkPorts();
let target=ports().find(r=>r.nm==='Port Est'),single=ports().find(r=>r.nm==='Île Verte');
war(me,S.N[1]);me.fleet=0;
check(!attack(me,single,0,true),'missing ships');
check(attack(me,target,0,true)&&target.owner===me.i,'take other half');
me.fleet=4;check(attack(me,single,0,true),'take whole island');
save();loadGame();checkPorts();
check(S.R[single.id].owner===me.i&&S.R[target.id].owner===me.i,'saved conquests');
for(const port of ports()){selected=port.id;focusAt(selected);openView('Province');check(panel.innerHTML.includes(port.island),'port details')}
newWorld(3,'Iron Dawn',true);const existing=JSON.stringify(S.routes),count=S.routes.length;
chartIslands();chartIslands();checkPorts();check(existing===JSON.stringify(S.routes.slice(0,count)),'existing routes');
for(let k=0;k<10;k++){newWorld(k,'Atlas '+k);checkPorts()}
console.log('Islands passed · 11 seeds, old campaign expansion, naval access, conquests and reload')
}
`,c)
