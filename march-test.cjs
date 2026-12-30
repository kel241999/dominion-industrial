// Armies take real roads: no neutral ground, ships only where there is a coast, and land targets fought on land.
const vm=require('vm'),h=require('./harness.cjs')(),c=h.ctx;
vm.runInContext(`
{
const check=(x,m)=>{if(!x)throw Error(m)};let seen=0,land=0,sea=0,none=0;
for(const s of ['Iron Dawn','Atlas 3','Granite']){newWorld(0,s);
 for(const n of S.N)for(const b of S.N){if(n===b)continue;if(!sim.war(n.i,b.i))S.wars.push({A:[n.i],B:[b.i],since:0});
  for(const r of sim.own(b.i)){for(const fleet of [0,4]){n.fleet=fleet;const w=approach(n,r.id);seen++;if(!w){none++;continue}
   if(!fleet)check(!w.water,'sailed without ships');
   if(w.landing){sea++;check(G.land[r.id].coast,'landed in the interior: '+r.nm)}else land++;
   if(atSea(n,r,w))check(w.landing&&b.fleet,'sea battle for a land march: '+r.nm);
   w.path.forEach((id,i)=>{const o=S.R[id].owner;if(!w.sail[i])check(mayMarch(n,o,id,r.id),'crossed '+S.N[o]?.name)});
   for(let i=1;i<w.path.length;i++)check(G.adj[w.path[i-1]].some(e=>e.r===w.path[i]),'jumped a border');
   const t=itinerary(n,r.id,true);check(t.days>=2&&t.time>=1,'no time')}}
  S.wars=S.wars.filter(w=>!(w.A[0]===n.i&&w.B[0]===b.i&&w.since===0))}}
newWorld(0,'Iron Dawn');me.fleet=0;S.wars=[];let far=null;for(const n of S.N.slice(1)){war(me,n);far=sim.own(n.i).find(r=>!approach(me,r.id));if(far)break;S.wars=[]}check(far,'every country can be reached on foot');{selected=far.id;const n=S.N[far.owner];me.army=20;me.grain=50;const cash=me.cash;n.fleet=0;check(/No way/.test(sendOrder(me,n,'march',far.id)),'an army set out anyway');check(me.cash===cash,'paid for nothing');check(/No way there/.test(marchText(itinerary(me,far.id,true),far)),'panel explains')}
console.log('March passed · '+seen+' plans, '+land+' by land, '+sea+' landings, '+none+' closed');
}`,c);
