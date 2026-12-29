// Run with Node and @napi-rs/canvas. Times overlay draw and transform submission only, excluding browser composition.
const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const screen=createCanvas(780,1688),el={parentElement:{},getContext:()=>screen.getContext('2d')};
screen.before=()=>{};const make=()=>Object.assign(createCanvas(1,1),{style:{},setAttribute(){}});const c=vm.createContext({console,performance,buildLandscape:require('./landscape.js'),document:{createElement:make,getElementById:id=>id==='map'?screen:{...el},querySelector:()=>el,addEventListener(){}},innerWidth:390,innerHeight:844,devicePixelRatio:2,localStorage:{getItem(){},setItem(){}},setTimeout(){},clearTimeout(){},clearInterval(){}});
for(const f of ['core','data','geo','sim','industrial','epoch','press','dispatch','terrain','tactics','battle','game'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
vm.runInContext(`
console.log('Zoom · median ms · p95 ms · max ms · frames over 16.7 ms');
begin();openView('');
for(let z of [.38,.9,1.2,2.2]){
 scale=z;draw();let times=[];
 for(let j=-4;j<120;j++){
 cx=G.W*.5+Math.sin(j*.13)*200;cy=G.H*.5+j*5;
 let t=performance.now();slideMap();ctx.getImageData(0,0,1,1);if(j>=0)times.push(performance.now()-t);
 }
 times.sort((a,b)=>a-b);console.log(z,times[60].toFixed(2),times[113].toFixed(2),times[119].toFixed(2),times.filter(x=>x>16.7).length)
}

`,c);
