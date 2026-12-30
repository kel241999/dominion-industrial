// A hundred years on the desk, reasons for wars, and a market that follows the harvest.
const vm=require('vm'),h=require('./harness.cjs')({own:1}),c=h.ctx;
vm.runInContext(`
{
const check=(x,m)=>{if(!x)throw Error(m)};
newWorld(4,'hundred',false,{world:'own',hard:1});active=true;let why=0,all=0,lo=9,hi=0,seen=0;const holder=S.N.find(n=>n.sl);
for(let g=0;g<60000&&sim.year()<1956;g++){S.age.stop='';dayStep();delete S.arrived;S.over=null;me.cash=Math.max(900,me.cash);me.approval=70;me.stab=80;me.army=Math.max(60,me.army);for(const b of S.N)if(b!==me)sim.P(me.i,b.i).al=1;
 const p=cropPrice(holder);lo=Math.min(lo,p);hi=Math.max(hi,p);
 if(S.log[0]!==globalThis.lastLog){globalThis.lastLog=S.log[0];for(const l of S.log.slice(0,6))if(/declares war/.test(l)&&!(globalThis.warSeen??=new Set).has(l)){warSeen.add(l);all++;if(/declares war on [^.]+\\. ./.test(l))why++}}
 const q=S.age.queue.find(q=>q.id==='hundred');if(q){seen++;const v=letterView(q);check(!/undefined|NaN/.test(v.b),v.b);globalThis.text100=v.b;S.age.queue=[q];answer(0)}
 if(S.age.queue.length>2)S.age.queue=S.age.queue.slice(-1)}
check(seen===1,'the hundred-year letter came '+seen+' times');check(sim.year()>=1956&&me.alive,'the game stopped at a hundred');
check(all>5&&why/all>.7,'wars without a reason '+why+' of '+all);check(lo>.7&&lo<.9&&hi>1.1&&hi<1.3,'crop price '+lo+' to '+hi);
newWorld(3,'Iron Dawn');check(regimeOf(S.N[3])==='crown'&&regimeOf(S.N[8])==='crown'&&regimeOf(S.N[4])==='auto','governments of 1850');
console.log('A hundred years passed · '+why+' of '+all+' wars explained · crop price '+lo+' to '+hi);console.log(text100);console.log([...warSeen].slice(0,5).join('\\n'));
}`,c);
