const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({console,assert});
for(const f of ['core','data','geo','sim','industrial','dispatch'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),context);
vm.runInContext(`
for(let i=0;i<20;i++){
 newWorld(i);
 assert.equal(me.i,i);assert.equal(sim.year(),1800);
 assert.ok(buy(me,0));
 advance();let snap=JSON.stringify(sim.save());resume(JSON.parse(snap));assert.equal(S.day,30);
 for(let j=0;j<360&&!S.over;j++){
 advance();S.events=[];assert.ok(Number.isFinite(me.cash));assert.ok(S.R.every(r=>S.N[r.owner].alive));
 }
}
console.log('20 campaigns and save round trips passed')`,context)
