// Loads the campaign exactly as index.html does, in a page made of stand-ins and without a graphics card.
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=function(opts={}){
 const noop=()=>{},els={},store=opts.store||{};
 const g2d=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='measureText'?s=>({width:s.length*7}):/^create/.test(String(k))?()=>({addColorStop:noop}):noop,set:(t,k,v)=>(t[k]=v,true)});
 const el=()=>({hidden:false,innerHTML:'',textContent:'',style:{},dataset:{},scrollTop:0,className:'',classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>g2d,parentElement:{hidden:false},setPointerCapture:noop,scrollIntoView:noop,setAttribute:noop,addEventListener:noop,querySelector:()=>null});
 const document={getElementById:id=>els[id]??=el(),querySelector:q=>els[q]??=el(),querySelectorAll:()=>[],addEventListener:noop,hidden:false,body:el(),documentElement:el()};
 const ctx=vm.createContext({console,Math,Date,JSON,performance,document,innerWidth:390,innerHeight:844,devicePixelRatio:2,setTimeout:opts.timers?setTimeout:()=>0,clearTimeout:noop,setInterval:()=>1,clearInterval:noop,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,confirm:()=>true,alert:noop,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},URL:{createObjectURL:()=>'',revokeObjectURL:noop},Blob:class{},addEventListener:noop,matchMedia:()=>({matches:false,addEventListener:noop}),Float32Array,Uint8Array,Uint8ClampedArray,Uint32Array,Int32Array});
 ctx.window=ctx.globalThis=ctx.self=ctx;
 const files=[...fs.readFileSync(path.join(__dirname,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
 for(const f of files)vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f});
 const run=c=>vm.runInContext(c,ctx);
 /* the older suites were written for the real powers */if(!opts.own)run("setup.world='real';seed='Iron Dawn';newWorld(0,seed,false)");
 return{ctx,run,els,store,files}
};
