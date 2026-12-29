const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
begin();openView('World');
let free=S.R.filter(r=>r.owner===-1);console.log(free.length,'frontiers');
selected=free.find(r=>claimRoute(me,r)?.land).id;openView('Province');
let army=me.army,cash=me.cash;
settle(me,S.R[selected]);settle(me,S.R[selected]);
if(me.cash!==cash-20||me.army!==army-1)throw Error('cost');
save();loadGame();let q=S.claims[0];S.mo=q.due;frontierTurn();
if(S.R[q.id].owner!==me.i||me.army!==army)throw Error('claim');
console.log('claim passed')
openView("Cabinet");if(!panel.innerHTML.includes("Abolish slavery"))throw Error("law");let before=me.stab;abolish(me);abolish(me);save();loadGame();if(me.stab!==before-4||!me.emancipated||lawPanel(S.N[9]))throw Error("abolition");console.log("abolition passed")
`,c)
