const fs=require('fs'),vm=require('vm');const el={parentElement:{},getContext:()=>new Proxy({},{get:(t,k)=>k==="measureText"?x=>({width:x.length*7}):()=>({addColorStop(){}})})};const db={};const c=vm.createContext({console,requestAnimationFrame(){},cancelAnimationFrame(){},document:{getElementById:()=>({...el}),querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
// Exercise the original campaign state for legacy save compatibility.
const create=newWorld;newWorld=(i,s)=>create(i,s,true);
function check(v){if(!v)throw Error('communication assertion')}
begin();let peer=S.N[4];selected=peer.cap;
me.wire=1;openView('Province');relation('rapport');
check(S.mail[0].due===1&&S.mail[0].channel==='Telegraph');
S.mo=1;deliver();check(S.mail[0].reply);S.mo=S.mail[0].due;deliver();
check(sim.bond(0,4)===12);
me.phone=peer.phone=peer.wire=1;
relation('rapport');check(sim.bond(0,4)===24&&!S.mail.length);
save();loadGame();selected=S.N[4].cap;relation('war');check(!sim.war(0,4));
S.mo++;relation('war');check(sim.war(0,4));depart(true);check(S.mail[0].due>S.mo);
console.log('Telegraph, direct call, cooldown, declaration and army travel passed')
`,c)
