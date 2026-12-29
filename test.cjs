const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({console,assert});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),context);
vm.runInContext(`
for(let i=0;i<20;i++){
 newWorld(i);
 assert.equal(me.i,i);assert.equal(sim.year(),1850);
 assert.ok(S.R.every(r=>r.division&&r.nm&&!/[0-9]/.test(r.nm)));
 if(!i){
 console.log('Regions',S.R.length);
 let old=JSON.parse(JSON.stringify(sim.save()));
 for(let r of old.R){delete r.division;let n=old.N[r.core];r.nm=n.city+(n.cap===r.id?'':' · '+r.id)}
 old.R[0].owner=0;resume(old);assert.equal(S.R[0].core,9);assert.ok(atlas[9].includes(S.R[0].nm));
 newWorld(i);
 }
 assert.ok(buy(me,0));
 advance();let snap=JSON.stringify(sim.save());resume(JSON.parse(snap));assert.equal(S.day,18030);
 for(let j=0;j<360&&!S.over;j++){
 advance();S.events=[];assert.ok(Number.isFinite(me.cash));assert.ok(S.R.every(r=>r.owner===-1||S.N[r.owner].alive));
 }
}
console.log('20 campaigns and save round trips passed')`,context)
