/* ==== century.js ==== What 1850 to 1950 fought over: unions, taxes, banks, power, the services, slavery and its end.
   Everything here is plain numbers in the save. Amounts are game balance. Dates marked in the data are the real ones. */
const luck=salt=>new D.Rng(S.seed+'/'+S.mo+'/'+salt);
const heads=n=>sim.own(n.i).reduce((a,r)=>a+r.pop,0);
/* ---------- laws the century argued about ---------- */
Object.assign(bills,{
 income:['Income tax',90,130,5,'minister','delegate','Tax what people earn, at a rate you set. Unions back it. The families do not.'],
 business:['Business tax',100,140,5,'minister','judge','Tax company profits, at a rate you set. Slows private fortunes.'],
 reserve:['Reserve bank system',420,680,9,'minister','judge','Regional banks with a lender of last resort. Panics end sooner and credit doubles.'],
 right:['Right to organize',70,110,5,'advocate','delegate','Unions become lawful. They grow faster, and strike less often without warning.'],
 child:['Factory children act',70,95,5,'advocate','delegate','No child under twelve in a mill or mine. −4% mill output, steadier labor.'],
 hours:['Eight-hour day',120,190,6,'advocate','judge','Eight hours for work. −6% mill output, far fewer strikes.'],
 insurance:['Workers’ insurance',160,260,8,'minister','advocate','Sickness, accident and old-age funds. Costs £1 per mill, lasting calm.'],
 minwage:['Minimum wage act',130,210,6,'minister','advocate','A floor under wages. Costs £1 per two mills, raises approval each quarter.'],
 combination:['Ban on combinations',50,80,3,'judge','minister','Unions become a crime. Growth halves, resentment does not.'],
 suffrage:['Votes for women',110,170,7,'advocate','delegate','The electorate doubles. Reform bills gain support in every chamber.'],
 gradual:['Free birth law',90,140,6,'advocate','delegate','Children of enslaved mothers are born free. Slavery dies slowly, over a generation.'],
 buyout:['Compensated emancipation',140,200,6,'minister','delegate','Pay slaveholders, free everyone. The money goes to the owners, not to the freed.'],
 emancipate:['Immediate emancipation',120,180,6,'advocate','judge','Free everyone at once with no payment. Slaveholding districts may take up arms.']
});
bills.bank[0]='Central bank';
const lawSets={Treasury:['income','business','tax','bank','reserve','antitrust','monopoly','disclosure'],Labor:['right','child','hours','insurance','minwage','combination'],Freedom:['gradual','buyout','emancipate','equality','suffrage'],State:['charter','jury','pressLaw','sedition','repeal']};
/* the year each country first put the tax to law. 1 marks a scenario date where no record was found */
const taxYear={income:{0:1842,14:1887,3:1891,5:1900,7:1903,8:1903,1:1914,4:1916,19:1861},business:{19:1894,14:1899,1:1917,0:1920,3:1920}};
const taxDate=(k,n=me)=>taxYear[k][n.i]||(k==='income'?1913:1920),taxKnown=(k,n=me)=>!!taxYear[k][n.i];
const lawFrom={hours:1866,insurance:1883,minwage:1894,suffrage:1893};
function lawGate(k){
 if(!S.epoch)return'';const y=sim.year(),c=S.civic,L=c.laws;
 if(k==='income'||k==='business'){const d=taxDate(k);if(y<d&&!open())return'Reaches the floor in '+d+(taxKnown(k)?'':' (scenario date)');if(c.struck?.[k]>y)return'Struck down by the courts. An amendment can reach the floor in '+c.struck[k]}
 if(k==='bank'&&!c.draft?.sponsored&&rich(me)<10)return'Needs 10 millionaires to subscribe. You have '+rich(me);
 if(k==='reserve'){if(!L.bank)return'Needs a central bank first';if(rich(me)<25)return'Needs 25 millionaires to subscribe. You have '+rich(me)}
 if(lawFrom[k]&&y<lawFrom[k]&&(real()||y<lawFrom[k]-(open()?60:25)))return'The movement for it begins around '+lawFrom[k];
 if(['right','combination'].includes(k)&&S.labor.d<6)return'Unions are still too small to argue over';
 if(k==='right'&&L.combination)return'';if(k==='combination'&&L.right)return'The right to organize is law';
 if(['gradual','buyout','emancipate'].includes(k)){if(!me.sl||me.emancipated)return'No slavery to end';if(k==='gradual'&&me.sl.birth)return'In force';if(k==='buyout'&&me.cash<buyoutCost()*.25)return'The payment is £'+buyoutCost()+'. Hold a quarter of it, the rest goes on bonds'}
 if(k==='ration'&&!sim.atWar(me.i)&&!c.draft)return'Only in wartime';if(k==='veterans'&&!S.age.battles&&!S.age.wars)return'After a war';if(k==='lynch'&&hid(me)!==19)return'No such crisis here';
 if(k==='equality'&&bound())return'It cannot stand while people are held as property';
 return(c.wait?.[k]||0)>S.mo?'Defeated. Can return '+termDate(c.wait[k]):''
}
const rolled=new Set(['income','business','reserve','right','child','hours','insurance','minwage','combination','suffrage','gradual','buyout','emancipate']);
/* the vote itself: projected support, then what members do on the day */
function rollCall(k){const q=luck('vote'+k),need=k==='income'&&S.civic.struck?.income?67:51,V=votes().map(v=>({...v,got:C(Math.round(v.support+q.r(-8,8)),2,98)})),pass=V.every(v=>v.got>=need);S.civic.roll={k,y:sim.year(),pass,need,V:V.map(v=>[v.name,v.got])};return pass}
function loseVote(k){const c=S.civic;c.wait={...c.wait,[k]:S.mo+12};delete c.draft;c.lobby=0;me.cash-=20;if(prefer(k)>0){S.labor.mood=C(S.labor.mood-8,0,100)}log(bills[k][0]+' defeated on the floor · '+c.roll.V.map(v=>v[0]+' '+v[1]+'%').join(', ')+'.');return bills[k][0]+' was voted down'}
function enact(k,forced){
 const c=S.civic,L=c.laws,B=S.labor;
 if(k==='income'||k==='business'){S.rates[k]=1;me.approval=C(me.approval-3,0,100)}
 if(k==='right'){delete L.combination;B.mood+=14;c.legal-=5}
 if(k==='combination'){delete L.right;B.mood-=20;c.legal+=12}
 if(['child','hours','insurance','minwage'].includes(k)){B.mood+=12;me.approval+=4;B.won.push(k)}
 if(k==='divorce')S.age.push={k:'suffrage',v:6};if(k==='veterans')me.approval+=6;if(k==='merit')c.legal-=8;if(k==='schooling')me.approval+=4;if(k==='quota')for(const b of sim.live())if(b!==me)sim.op(b.i,me.i,-4);if(k==='homestead')c.race+=8;if(k==='lynch')c.race-=10;
 if(k==='suffrage'){me.approval+=6;c.legal-=6}
 if(k==='reserve')me.cash+=600;
 if(k==='gradual'){me.sl.birth=sim.year();me.sl.res-=6;c.race-=4;me.sl.ab+=6}
 if(k==='buyout'){const p=buyoutCost(),now=C(me.cash-60,0,p);me.cash-=now;S.bank.loan+=p-now;setFree(me,'Compensated');log('£'+p+' owed to slaveholders'+(p>now?', £'+(p-now)+' of it in bonds':'')+'. Nothing was paid to the people they held.')}
 if(k==='emancipate')setFree(me,'Act of the legislature');
 if(B.dem?.k===k){B.dem=null;B.cool=S.mo+20;B.mood+=8;if(B.strike)endStrike('won')}
 B.mood=C(B.mood,0,100);me.approval=C(me.approval,0,100);for(const z of['legal','tax','race'])c[z]=C(c[z],0,100);
 if(forced)note('labor',bills[k][0]+' forced through by a general strike')
}
/* ---------- a line in the chronicle ---------- */
function note(kind,text){S.age.log.unshift([S.mo,kind,text]);S.age.log.length=Math.min(120,S.age.log.length)}
/* ---------- beginnings, also for campaigns saved before any of this ---------- */
const held={19:3200,5:330,6:2500},crop={19:'Cotton',5:'Sugar',6:'Sugar and coffee'},yieldOf={19:24,5:11,6:15};
function initAge(){
 if(!S.epoch)return;
 S.labor??={d:3,mood:54,sec:[4,5,2,2,3],dem:null,strike:null,cool:S.mo+14,won:[]};S.rates??={income:0,business:0};S.bank??={rate:1,loan:0,panic:0};S.age??={log:[],seen:{},queue:[],done:{},ch:0};S.civic.wait??={};
 const y=sim.year();
 for(const n of S.N){n.br??={};n.plants??=[];n.un??=3+n.i%4;n.temper??=.25+(D.hash(S.seed+'temper'+n.i)%100)/133;
 if(heldAt(n)&&!n.sl){const f=n.emancipated?0:1;n.sl={p:f?Math.round(heldAt(n)*(1+(y-1850)*(hid(n)===19?.021:-.004))):0,st:0,use:'fields',drive:1,trade:1,res:22,ab:hid(n)===19?24:hid(n)===5?8:11,esc:0,sold:0,freed:0,free:n.emancipated?{y:n.emancipated,how:'Earlier law'}:null}}}
}
/* ---------- fortunes, taxes, banks ---------- */
function rich(n){const c=Math.min(n.mills,40)*.45+n.steel*2+n.rail*2+n.generator+n.grid*4+n.cars*4+n.broadcast*3+S.trades.filter(t=>t.includes(n.i)).length*.4+(n===me?S.influence.houses.reduce((a,h)=>a+h.wealth,0)*.55:3);return Math.max(0,Math.floor(c*(n===me?1-.04*(S.rates?.income||0)-.03*(S.rates?.business||0):1)*(S.bank?.panic?.8:1)))}
const incomeTax=n=>Math.round((S.rates.income||0)*(4+rich(n)*1.5+heads(n)*.3)),businessTax=n=>Math.round((S.rates.business||0)*(2+Math.min(n.mills,60)*1.1+n.rail*5+n.steel*4+n.cars*6+n.grid*8));
const creditLimit=()=>S.civic.laws.bank?(400+45*rich(me))*(S.civic.laws.reserve?2:1):0;
const interest=()=>Math.ceil(S.bank.loan*(S.civic.laws.reserve?.0028:.0045)*[.8,1,1.35][S.bank.rate]);
function borrow(v){const b=S.bank;if(v>0){if(b.loan+v>creditLimit())return'The bank will not lend more';b.loan+=v;me.cash+=v;return'£'+v+' borrowed'}v=Math.min(-v,b.loan,Math.max(0,me.cash));b.loan-=v;me.cash-=v;return'£'+v+' repaid'}
function setRate(k,v){if(k==='bank')S.bank.rate=v;else{S.rates[k]=v}}
const panics={1857:[8,'Railway shares collapse and banks close their doors.'],1873:[8,'A great railway house fails. Mills shut within the week.'],1893:[4,'Gold drains from the vaults and railways fall into receivership.'],1907:[9,'Trust companies face lines around the block.'],1929:[9,'The market falls for days without a floor.']};
function panicTurn(){
 const b=S.bank,p=panics[sim.year()],L=S.civic.laws,burst=!real()&&!b.panic&&speculation();if(real()?p&&S.mo%12===p[0]:burst){const big=real()?sim.year()===1929:sim.year()>1920&&luck('crash').chance(.5);b.why=(p||panics[luck('panic').pick([1857,1873,1893,1907])])[1];b.panic=Math.max(3,Math.round((big?34:15)*(L.bank?.72:1)*(L.reserve?.5:1)*(b.rate===0?1.25:b.rate===2?.8:1)));b.year=sim.year();S.labor.mood=C(S.labor.mood-10,0,100);for(const h of S.influence.houses)h.wealth*=big?.62:.8;for(const n of sim.live())if(n!==me)n.slump=big?20:9;log('Panic of '+b.year+'. '+b.why);note('money','The Panic of '+b.year);tell('panic')}
 else if(b.panic){b.panic--;if(!b.panic)log('Credit returns. The slump of '+(b.year||'')+' is over.')}
}
/* ---------- power stations ---------- */
const plants={coal:['Coal station',1882,900,18,6,20,'station','Burns 1 coal a month'],hydro:['River dam',1882,1450,28,12,32,'station','No fuel. Needs a river, hills or mountains'],oil:['Oil-fired station',1905,1700,26,8,42,'engine','No coal needed'],turbine:['Turbine superstation',1922,4200,60,12,95,'grid','Burns 2 coal a month'],atom:['Atomic power station',1954,17000,95,30,240,'quantum','No coal. Needs quantum physics']};
const canDam=r=>{const c=G.land[r.id];return c.river||c.terr==='hills'||c.terr==='mount'};
function plantGate(n,k,r){const p=plants[k];if(real()&&sim.year()<p[1])return'From '+p[1];if(!n[p[6]])return'Needs '+advances.find(a=>a[0]===p[6])[1];if(r){if(r.owner!==n.i)return'Not your province';if(k==='hydro'&&!canDam(r))return'Needs a river, hills or mountains';if(n.plants.filter(q=>q.r===r.id).length>=(n.cap===r.id?2:1))return'No room here'}return n.cash<p[2]||n.iron<p[3]?'Needs £'+p[2]+' and '+p[3]+' iron':''}
function raisePlant(n,k,r){if(plantGate(n,k,r))return plantGate(n,k,r);const p=plants[k];n.cash-=p[2];n.iron-=p[3];n.plants.push({k,r:r.id,due:S.mo+p[4]});if(n===me)log(p[0]+' begun at '+r.nm+' · '+p[4]+' months.');return p[0]+' begun at '+r.nm}
const running3=(n,q)=>q.due<=S.mo&&S.R[q.r]?.owner===n.i;
function current(n){let coal=n.coal,s=0;for(const q of n.plants||[]){if(!running3(n,q))continue;const c=q.k==='coal'?1:q.k==='turbine'?2:0;if(c&&coal<c)continue;coal-=c;s+=plants[q.k][5]}s+=worksPower(n);const d=Math.round(4*n.mills+2.2*sim.own(n.i).length+22*n.grid+Math.min(40,n.lab.cars)*.6+30*n.tv);return{supply:s,demand:d,used:Math.min(s,d),coal:n.coal-coal}}
/* ---------- branches of service ---------- */
const branches={
 eng:['Corps of Engineers',1850,180,2,'','Bridges, trenches and wire. Engineers join the line.'],
 guard:['Guards',1850,220,3,'','Picked infantry who hold ground longest.'],
 mar:['Marines',1850,200,2,'','Landings from the sea. Needs a fleet.'],
 signal:['Signal Corps',1860,260,2,'wire','Orders arrive faster and reserves come sooner.'],
 med:['Medical Corps',1862,240,2,'aid','Ambulances on the field. The wounded return.'],
 mgc:['Machine Gun Corps',1888,900,3,'mg','Trained crews and more guns with every regiment.'],
 air:['Air Service',1907,1600,5,'plane','Scouts and fighters over the field.'],
 tankc:['Tank Corps',1917,2600,6,'tank','Armor leads the attack.'],
 airf:['Independent Air Force',1918,4200,8,'airforce','A third service. Air strikes return sooner.'],
 women:['Women’s Service Corps',1917,700,3,'','Drivers, clerks, nurses and gunners. +1 infantry a quarter.'],
 para:['Airborne',1940,3200,6,'airforce','Drop behind the enemy line.'],
 ranger:['Commandos',1940,1800,4,'radio','Small raids by picked men.']};
const localName={0:{eng:'Royal Engineers',guard:'Brigade of Guards',mar:'Royal Marines',signal:'Royal Engineers Signal Service',med:'Royal Army Medical Corps',mgc:'Machine Gun Corps',air:'Royal Flying Corps',tankc:'Tank Corps',airf:'Royal Air Force',women:'Women’s Auxiliary Corps',para:'Parachute Regiment',ranger:'Commandos'},
 1:{eng:'Génie',guard:'Imperial Guard',mar:'Troupes de marine',air:'Aéronautique Militaire',tankc:'Artillerie Spéciale',airf:'Armée de l’Air',para:'Infanterie de l’Air'},
 3:{eng:'Pioneers',guard:'Prussian Guard',mar:'Seebataillon',signal:'Telegraph Troops',air:'Luftstreitkräfte',airf:'Luftwaffe',para:'Fallschirmjäger',tankc:'Panzer Troops'},
 4:{guard:'Imperial Guard',mar:'Naval Infantry',para:'Airborne Troops'},
 14:{guard:'Imperial Guard',mar:'Naval Landing Forces',air:'Army Air Service'},
 19:{eng:'Army Corps of Engineers',guard:'The Old Guard',mar:'Marine Corps',signal:'Army Signal Corps',med:'Army Medical Department',mgc:'Machine Gun Battalions',air:'Army Air Service',tankc:'Tank Corps',airf:'Army Air Forces',women:'Women’s Army Corps',para:'Airborne Divisions',ranger:'Army Rangers'}};
const branchName=(n,k)=>(k==='airf'&&hid(n)===19&&sim.year()>=1947?'United States Air Force':(!made()&&localName[n.i]?.[k]))||branches[k][0];
function branchGate(n,k){const b=branches[k];if(n.br[k])return'In service since '+n.br[k];const soon=real()?0:open()?20:10;if(sim.year()<b[1]-soon||never[k]>sim.year())return'From '+(b[1]-soon);if(b[4]&&!n[b[4]])return'Needs '+advances.find(a=>a[0]===b[4])[1];if(k==='mar'&&!n.fleet)return'Needs a fleet';if(k==='airf'&&!n.br.air)return'Needs the Air Service first';return n.cash<b[2]?'Needs £'+b[2]:''}
function raiseBranch(n,k){if(branchGate(n,k))return branchGate(n,k);n.cash-=branches[k][2];n.br[k]=sim.year();if(n===me){log(branchName(n,k)+' established.');note('arms',branchName(n,k)+' established')}return branchName(n,k)+' established'}
/* ---------- unions ---------- */
const trades5=[['Mill hands',n=>n.mills],['Miners',n=>n.mines*1.3],['Railway workers',n=>n.rail*9+n.roads],['Dockers and sailors',n=>n.fleet*.8+(S.routes||[]).filter(t=>t.sea&&t.owner===n.i).length],['Steelworkers',n=>n.steel*7+n.gun*.4+n.power*3]];
const demandName={wage:'A raise of one shilling in five',safety:'Guards on machines and inspectors in pits'};
const demandText=k=>demandName[k]||bills[k][0];
const likes={right:1,hours:1,child:1,insurance:1,minwage:1,suffrage:.7,income:1,business:1,antitrust:.8,equality:.4,emancipate:.5,buyout:.3,gradual:.3,pressLaw:.5,repeal:.8,disclosure:.7,combination:-1,sedition:-1,monopoly:-1,tax:.3};
const prefer=k=>likes[k]||0;
const unionWeight=()=>S.labor?Math.min(27,Math.round(S.labor.d*.46)):0;
const unionVote=k=>S.epoch&&S.labor&&k?Math.round(prefer(k)*unionWeight()):0;
const unionSeat=()=>S.epoch&&S.labor?Math.round((S.labor.mood-50)/50*unionWeight()*.7):0;
/* how the wider movement, the slaveholders and the franchise move a chamber */
function cause(k,i){if(!S.epoch||!k)return 0;let v=0;const L=S.civic.laws,s=me.sl;if(s&&!me.emancipated&&['gradual','buyout','emancipate','equality'].includes(k))v+=Math.round(s.ab*.42-({gradual:12,buyout:16,emancipate:27,equality:14}[k])-(i%2?4:0));if(L.suffrage&&['child','minwage','insurance','equality','hours'].includes(k))v+=7;if(k==='suffrage')v-=C(16-(sim.year()-1893)*.8,0,30);else if(lawFrom[k]&&sim.year()<lawFrom[k])v-=(lawFrom[k]-sim.year())*.9;if((k==='income'||k==='business')&&sim.atWar(me.i))v+=9;if(['income','business'].includes(k))v-=9;if(['hours','minwage','right'].includes(k))v-=7;return Math.round(v)}
const strikeHit=n=>{if(n!==me||!S.labor?.strike)return[1,1];const s=S.labor.strike.sec;return s==='all'?[.35,.55]:s===0?[.25,1]:s===1?[.6,.97]:s===2?[.85,.88]:s===3?[.95,.86]:[.8,.93]};
function laborTurn(){
 const B=S.labor,L=S.civic.laws,w=trades5.map(t=>Math.max(.2,t[1](me))),q=luck('labor'),y=sim.year(),cap=L.right?72:L.combination?20:44;
 let g=.05+.02*Math.min(8,me.mills/3)+(L.right?.17:0)+(B.mood<45?.08:0)+(y>1880?.05:0)+(y>1932?.06:0);if(L.combination)g*=.4;
 B.sec=B.sec.map((d,i)=>C(d+g*(.7+.6*q.f())*[1,1.3,1,.9,1.1][i]*(1-d/cap),0,85));B.d=B.sec.reduce((a,d,i)=>a+d*w[i],0)/w.reduce((a,b)=>a+b,0);
 const aim=56+(L.hours?11:0)+(L.child?5:0)+(L.insurance?10:0)+(L.minwage?8:0)+Math.min(8,me.rights*2)+(S.tax===1?4:S.tax===3?-8:0)-(me.grain?0:12)-(S.bank.panic?13:0)-(L.combination?14:0)-(L.sedition?6:0)-Math.min(20,(y-1850)/5);
 B.mood=C(B.mood+(aim-B.mood)*.05+q.r(-.8,.8),0,100);
 if(B.strike){
  const s=B.strike;s.m++;me.approval=C(me.approval-1,0,100);if(s.sec==='all')me.stab=Math.max(1,me.stab-2);
  if(s.m>=(s.sec==='all'?9:5)){B.mood-=9;endStrike('lost')}else if(s.sec==='all'&&s.m===3&&!L[s.k]&&bills[s.k]){tell('general')}
  return
 }
 if(B.dem){if(S.mo>=B.dem.due){const all=B.d>=34&&B.mood<44&&bills[B.dem.k];B.strike={sec:all?'all':B.dem.sec,m:0,k:B.dem.k};log(all?'General strike! The country stops for '+demandText(B.dem.k).toLowerCase()+'.':trades5[B.dem.sec][0]+' walk out.');note('labor',all?'General strike':trades5[B.dem.sec][0]+' walk out');if(all||D.display.letters==='stop')S.age.stop='Labor'}return}
 if(B.d>5&&S.mo>=B.cool&&q.chance(.05+Math.max(0,58-B.mood)*.004)){
  const wants=['child','right','hours','insurance','minwage'].filter(k=>!L[k]&&(k==='right'?B.d>=8:!lawGate(k))),sec=q.weighted([0,1,2,3,4],i=>B.sec[i]*w[i]);
  const k=wants.length&&q.chance(.62)?q.pick(wants.slice(0,2)):me.rights<3&&q.chance(.4)?'safety':'wage';B.dem={k,sec,due:S.mo+(L.right?11:8)};log(trades5[sec][0]+' present a demand: '+demandText(k)+'.');tell('demand')}
}
function endStrike(how){const B=S.labor,s=B.strike;if(!s)return;B.strike=null;B.dem=null;B.cool=S.mo+(how==='won'?22:14);log(how==='won'?'The strike ends. The unions won.':how==='troops'?'Troops clear the gates. The strike is broken.':'The strike collapses. Men go back without a word.');note('labor',how==='won'?'Strike won':how==='troops'?'Strike broken by troops':'Strike lost')}
const wageCost=()=>20+Math.round(me.mills*4+S.labor.d*2);
function labor(k){
 const B=S.labor,d=B.dem||B.strike;if(!d)return;const law=bills[d.k]&&d.k;
 if(k==='pay'){const c=wageCost();if(me.cash<c)return'Not enough in the treasury';me.cash-=c;B.mood=C(B.mood+(law?7:14),0,100);if(d.k==='safety')me.rights++;if(B.strike){if(B.strike.sec==='all'&&law)return'They want the law, not the money';endStrike('won')}else{B.dem=null;B.cool=S.mo+16}return'Terms signed'}
 if(k==='force'){if(!law)return;const n2=bills[law][0];S.civic.laws[law]=sim.year();if(S.civic.draft?.k===law)delete S.civic.draft;enact(law,true);log(n2+' passed under the pressure of the strike.');return n2+' is law'}
 if(k==='troops'){if(me.army<3)return'Requires 3 infantry';me.approval=C(me.approval-7,0,100);S.civic.legal=C(S.civic.legal+9,0,100);B.mood=C(B.mood-16,0,100);B.sec=B.sec.map(x=>Math.min(85,x+2.5));S.network[2]=Math.max(0,S.network[2]-6);S.age.shot=(S.age.shot||0)+1;endStrike('troops');return'The gates are clear. The funerals are large'}
 if(k==='refuse'){B.mood=C(B.mood-6,0,100);if(B.dem)B.dem.due=Math.min(B.dem.due,S.mo+2);return'They will not wait long'}
}
/* ---------- slavery: what it earned, what it did, and how it ends ---------- */
/* what a harvest fetches moves up and down, and the price of the people who bring it in moves with it. The size of the swings is the game's own */
const cottonYears=[[1850,1.15],[1852,.88],[1857,1.25],[1858,1.05],[1861,1.3],[1864,1.8],[1867,1.3],[1872,1.05],[1880,.82],[1895,.65]];
function cropPrice(n){const m=S.mo,h=(D.hash(S.seed+'crop'+n.i)>>>0)%628/100,wave=1+.17*Math.sin(m/19+h)+.08*Math.sin(m/6.3+h*2);if(hid(n)!==19)return+wave.toFixed(2);const y=1800+m/12,k=cottonYears.findIndex(q=>q[0]>y);if(k<1)return k<0?.65:1.15;const[a,b]=[cottonYears[k-1],cottonYears[k]];return+(D.lerp(a[1],b[1],(y-a[0])/(b[0]-a[0]))+(wave-1)*.25).toFixed(2)}
const cropWord=v=>v>1.15?'dear':v>1.04?'rising':v>.95?'steady':v>.84?'falling':'cheap';
const lotPrice=n=>Math.round((.35+.65*cropPrice(n))*(hid(n)===19?20+C(sim.year()-1850,0,10)*1.5:18)*(1-n.sl.ab/260)*(S.civic?.war&&n===me?.35:1)*(n.sl.birth?.7:1));
const buyoutCost=(n=me)=>Math.round(n.sl.p*(hid(n)===19?.42:hid(n)===5?1.3:.4));
function bondage(n){const s=n.sl;if(!s||n.emancipated)return 0;const D2=[.82,1,1.24][s.drive];return yieldAt(n)*(s.p/heldAt(n))*D2*cropPrice(n)*(1-s.res/210)*(n===me&&S.civic.war?.45:1)}
const gang=(n,k)=>n.sl&&!n.emancipated&&n.sl.use===k?n.sl.st/10*[.82,1,1.24][n.sl.drive]*(1-n.sl.res/160):0;
/* free labor starts poorer and ends richer, and land, schools and the vote decide how soon */
function freedom(n){const s=n.sl;if(!s?.free)return 0;const f=s.free,a=C((sim.year()-f.y)/18,0,1),lift=(f.land?.22:0)+(f.school?.2:0)+(f.vote?.16:0)-(f.code?.18:0);return yieldAt(n)*(.52+a*(.66+lift))}
function setFree(n,how='Decree'){const s=n.sl;if(!s||n.emancipated&&s.free)return;n.emancipated??=sim.year();s.free={y:sim.year(),how};s.freed+=Math.round(s.p);n.sl.gone=Math.round(s.p);s.p=0;s.st=0;s.res=0;
 if(n===me){const c=S.civic;if(how==='Act of the legislature'){c.race=C(c.race+18,0,100);me.stab=C(me.stab-6,0,100)}else if(how==='Compensated'){c.race=C(c.race-6,0,100);me.stab=C(me.stab-1,0,100)}else if(how==='Decree')c.race=C(c.race+8,0,100);for(const b of sim.live())if(b!==me&&!b.sl)sim.op(b.i,me.i,12);log(how+' · '+(s.gone/1000).toFixed(s.gone>999?2:3).replace(/0+$/,'').replace(/\.$/,'')+' million people are free.');note('freedom','Slavery ends · '+how);tell('jubilee')}}
function market(k){
 const s=me.sl;if(!s||me.emancipated)return;const p=lotPrice(me);
 if(k==='buy'){if(s.trade===0)return'The sale of people is banned';if(me.cash<p)return'Needs £'+p;me.cash-=p;s.st+=10;s.sold+=10;s.res=C(s.res+1.6,0,100);s.ab=C(s.ab+.9,0,100);return'10,000 people moved to state works. Families were parted to do it'}
 if(k==='sell'){if(s.trade===0)return'The sale of people is banned';if(s.st<10)return'The state holds no one to sell';me.cash+=Math.round(p*.86);s.st-=10;s.sold+=10;s.res=C(s.res+1.6,0,100);s.ab=C(s.ab+.9,0,100);return'10,000 people sold away'}
 if(k==='ransom'){if(me.cash<p)return'Needs £'+p;me.cash-=p;if(s.st>=10)s.st-=10;s.p-=10;s.freed+=10;s.res=C(s.res-1.2,0,100);s.ab=C(s.ab+1.6,0,100);return'10,000 people freed and given papers'}
}
function bondTurn(n){
 const s=n.sl;if(!s)return;const y=sim.year();
 if(n.emancipated&&!s.free){setFree(n,n===me?'Decree':'Law');return}
 if(s.free){const f=s.free;if(n===me){if(!f.code&&y-f.y>=7&&!f.vote&&!S.civic.laws.equality&&S.mo%12===0){f.code=1;log('Local codes bind the freed to old fields. Racial grievances grow.');tell('codes')}if(f.code){if(S.mo%6===0)S.civic.race=C(S.civic.race+1.5,0,100);if(S.civic.laws.equality&&f.vote){f.code=0;log('The codes are struck down.');note('freedom','The codes are struck down')}}}return}
 const q=luck('bond'+n.i),mine=n===me,L=mine?S.civic.laws:{};
 s.p=Math.max(0,s.p*(1+((hid(n)===19?.0019:-.0005)-(s.drive-1)*.0008-(s.birth?.0034:0))));if(s.st>s.p)s.st=s.p;
 const aim=16+s.drive*12+s.trade*8+s.ab*.24+(mine&&S.civic.war?25:0);s.res=C(s.res+(aim-s.res)*.05,0,100);
 const run=s.p*.00005*(1+s.res/28)*(S.age.done.railroad===0?2.4:S.age.done.fugitive===0?.8:1.3);s.esc+=run;s.p-=run;s.sold+=s.trade*(hid(n)===19?.85:.3);
 s.ab=C(s.ab+.05+(L.pressLaw?.06:0)-(L.sedition?.07:0)+(s.res>45?.05:0)+(y>1857?.05:0)+(S.patrol?.05:0),0,100);
 if(s.birth&&s.p<heldAt(n)*.22){setFree(n,'Free birth law, completed');return}
 if(mine&&s.res>30&&q.chance(s.res/100*.035)&&!(S.age.riseAt>S.mo-30)){S.age.riseAt=S.mo;tell('rising')}
 if(!mine){const due={19:1863,5:1883,6:1886}[n.i]-(S.patrol?6:0)-(S.age.boycott?4:0);if(real()?y>=due&&q.chance(.022):q.chance(y>=due?.02:s.ab/100*.004*(aimOf(n)==='reform'?3:1)*(S.patrol?1.6:1)))abolish(n)}
}
/* a government at war with its own slaveholders can free everyone in the rebel districts, and arm them */
function proclaim(){const s=me.sl,w=S.civic.war;if(!s||me.emancipated||!w)return;me.emancipated=sim.year();setFree(me,'War proclamation');me.army+=5;w.army=Math.max(2,Math.round(w.army*.6));me.stab=C(me.stab+5,0,100);S.civic.race=C(S.civic.race-10,0,100);log('Freedmen enlist. Five new regiments march under the flag.');note('arms','Regiments of freedmen enlist');return'The proclamation is read in every camp'}
function rebuild(k){const f=me.sl?.free;if(!f||f[k])return;const c={land:420,school:240,vote:160}[k];if(me.cash<c)return'Needs £'+c;me.cash-=c;f[k]=sim.year();me.sl.res=0;S.civic.race=C(S.civic.race-{land:9,school:6,vote:8}[k]+(k==='vote'&&!S.civic.laws.equality?4:0),0,100);me.approval=C(me.approval+3,0,100);const t={land:'Land granted to the freed',school:'Schools open for the freed',vote:'The freed vote'}[k];log(t+'.');note('freedom',t);return t}
/* ---------- the money, month by month ---------- */
const millRoom=n=>Math.floor(6+heads(n)*.9+S.trades.filter(t=>t.includes(n.i)).length*1.5+(sim.year()-1850)*.4+6*n.steamship+8*n.rail);
function ageIncome(n){
 if(!S.epoch||!S.age)return 0;let v=0;const mine=n===me;
 v+=bondage(n)+freedom(n)+gang(n,'fields')*2.1;
 /* cloth has to be sold: mills beyond what the market takes earn a third */
 v-=Math.max(0,Math.min(n.mills,n.coal)-millRoom(n))*(5+3*n.steam+2*n.loom+6*n.power+4*n.station+12*n.grid)*.66;
 const e=current(n);v+=e.used*.72+gadgetMoney(n)+worksMoney(n)+skyMoney(n);
 if(mine){v+=incomeTax(n)+businessTax(n);const L=S.civic.laws,mills=Math.min(n.mills,n.coal);if(L.child)v-=mills*.25;if(L.hours)v-=mills*.35;if(L.reserve)v+=25;v+=lawMoney();if(L.merit)v+=Math.min(400,sim.own(me.i).length*2+rich(me));if(L.bank)v+=[1.2,0,-.8][S.bank.rate]*Math.min(20,rich(n))}
 return v*(n===me?[1.1,1,.95]:[.92,1,1.18])[ruleOf('hard')]*rgv(n,'income',1)
}
function ageCost(n){if(!S.epoch||!S.age)return 0;let v=Object.keys(n.br||{}).reduce((a,k)=>a+(branches[k]?.[3]||0),0)+(n.plants||[]).filter(q=>q.due<=S.mo).length*2;if(n===me){v+=interest()+(S.patrol?3:0)+programCost(n);if(S.civic.laws.insurance)v+=n.mills;if(S.civic.laws.minwage)v+=Math.ceil(n.mills/2)}return Math.ceil(v)}
/* a richer country is a bigger one to run: ministries, police, pay, pensions, and people who expect a drain that works */
const stateCost=(n,i)=>!S.epoch||!S.age?0:Math.round(.32*Math.max(0,i-150)+.14*Math.max(0,i-900)+.12*Math.max(0,i-2400));
const slumpOf=n=>n===me?(S.bank?.panic?S.civic.laws.reserve?.86:.72:1):n.slump?.82:1;
/* money nobody has a plan for gets spent: a year of revenue is the most a treasury keeps */
const vault=n=>Math.max(3000,budget(n).income*(n===me?12:8))*(n===me&&made()&&ruleOf("hard")<2?3:1);
/* ---------- every month ---------- */
function ageMonth(n){
 bondTurn(n);gadgetMonth(n);finishGreat(n);if(n===me)lawMonth();n.iron=C(n.iron+Math.floor(gang(n,'mines')*.22),0,120);n.coal=C(n.coal+Math.floor(gang(n,'mines')*.3),0,120);n.grain=C(n.grain+Math.floor(gang(n,'food')*.5),0,120);
 const e=current(n);n.coal=Math.max(0,n.coal-e.coal);if(n.slump)n.slump--;if(n.cash>3000&&S.mo%3===0){const v=vault(n);if(n.cash>v)n.cash-=Math.round((n.cash-v)*.12)}
 for(const q of n.plants||[])if(q.due===S.mo&&n===me){log(plants[q.k][0]+' at '+S.R[q.r].nm+' feeds the lines.');note('power',plants[q.k][0]+' opens at '+S.R[q.r].nm)}
 if(S.mo%3===0){n.plants=(n.plants||[]).filter(q=>S.R[q.r].owner===n.i);if(n.br.women)n.army++;if(n===me&&S.civic.laws.minwage)n.approval=Math.min(100,n.approval+1);if(n===me){n.approval=C(n.approval-Math.max(0,S.rates.income-1)-Math.max(0,S.rates.business-1),0,100);for(const h of S.influence.houses)h.wealth=Math.max(.6,h.wealth+(S.bank.panic?0:.012+me.mills*.0016)-(S.rates.income*.012+S.rates.business*.01))}}
 if(n!==me){const z=luck('mood'+n.i),w=sim.warsOf(n.i).length,have=sim.own(n.i).length,lost=Math.max(0,(n.had||have)-have);n.had=(n.had||have)+(have-(n.had||have))*.03;
  n.approval=C(n.approval+(60+(aimOf(n)==='reform'?10:0)-w*5-(n.slump?9:0)-Math.max(0,n.un-24)*.5-n.approval)*.06+z.r(-1.6,1.6),0,100);n.stab=C(n.stab+(66+(n.approval-58)*.6-w*9-(n.slump?10:0)-Math.min(30,lost*7)-n.stab)*.07+z.r(-1.8,1.8)-(z.chance(.0032)?z.r(16,40):0),1,100);
  n.un=C((n.un||3)+.03+n.mills*.004,0,60);if(n.un>26&&n.stab<48&&luck('st'+n.i).chance(.02)){n.cash-=60;n.stab=Math.max(5,n.stab-3);log('General strike in '+n.name+'.')}}
}
function ageTurn(){laborTurn();panicTurn();
 /* applause fades, calm frays, and great fortunes beside poor streets are a grievance of their own */
 const L=S.civic.laws,good=['child','hours','insurance','minwage','suffrage','equality','pressLaw'].filter(k=>L[k]).length;
 {/* a government that does well keeps what it earned. Only a harsh world, or the real one, pulls it back down */const soft=made()&&ruleOf('hard')<2,a=me.approval-(soft?90:60)-good*2,s=me.stab-(soft?94:72)-good;if(a>0)me.approval-=Math.ceil(a/13);if(s>0)me.stab-=Math.ceil(s/11)}
 if(S.mo%6===0&&rich(me)>=18&&!(S.rates.business||S.rates.income))S.civic.legal=C(S.civic.legal+2,0,100);
 if(S.mo%4===0&&S.labor.mood<40)S.civic.legal=C(S.civic.legal+1,0,100);
 /* the 1894 tax did not survive the Supreme Court. Seventeen years later an amendment did */
 if(hid(me)===19&&sim.year()===1895&&S.mo%12===4){const L=S.civic.laws,h=['income','business'].filter(k=>L[k]&&L[k]>=1890);for(const k of h){delete L[k];S.rates[k]=0;S.civic.struck={...S.civic.struck,[k]:k==='income'?1909:1909}}if(h.length){log('The Supreme Court strikes down the '+h.join(' and ')+' tax.');note('money','The court strikes down the '+h.join(' and ')+' tax');tell('court')}}
 storyTurn();othersTurn();worldMonth();skyMonth();medalWatch()}
/* ---------- statecraft: how the other nineteen think ---------- */
const might=(n,b)=>(n.army+n.gun*2.2+n.horse+n.fleet*.5+3)*combatFactor(n,b,false)*(1+.13*n.rifles+.15*n.shell+.18*n.rapid+.35*n.mg);
const bloc=n=>sim.allies(n.i).map(i=>S.N[i]).filter(b=>b.alive);
function weigh(n,t){/* how a war with t looks from here */const mine=might(n,t)+.35*bloc(n).reduce((a,b)=>a+might(b,t),0),his=might(t,n)+.45*bloc(t).reduce((a,b)=>a+might(b,n),0)+3*S.R[t.cap].fort;return mine/Math.max(1,his)*(sim.atWar(t.i)?1.25:1)}
function mostWanted(n,foe){/* a province worth taking and within reach */let best=null,m=-1e9;for(const r of sim.own(foe.i)){const near=G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===n.i),sea=!near;if(sea&&!(n.fleet>2&&G.land[r.id].coast)&&!(S.epoch&&approach(n,r.id)))continue;const v=r.pop*2+r.farm+r.mine*1.5+(foe.cap===r.id?3+(weigh(n,foe)>1.6?5:-4):0)-r.fort*2.4-(sea?4:0)+(r.core===n.i?5:0)+luck('w'+n.i+r.id).r(0,2);if(v>m){m=v;best=r}}return best}
/* why they came: said in the papers on the day */
function motive(n,t){const back=sim.own(t.i).find(r=>r.core===n.i),r=back||mostWanted(n,t);if(back)return'It wants '+back.nm+' back.';if(sim.O(n.i,t.i)<-45)return'There is old blood between them.';if(sim.own(t.i).length>S.R.length/sim.live().length*1.9)return'It fears how large '+t.name+' has become.';return r?'It wants the '+(r.mine>.42?'coal and iron':r.farm>1?'grain':'harbor and the mills')+' of '+r.nm+'.':'Nobody has given a reason.'}
function statecraft(n){
 const q=luck('st8'+n.i),foes=sim.live().filter(b=>sim.war(n.i,b.i)),foe=foes[0];
 if(foe){const w=weigh(n,foe),age=S.mo-sim.war(n.i,foe.i).since;
  if(foe!==me&&(age>=18&&q.chance(.10)||age>=6&&w<.62&&q.chance(.22)||n.cash<-60&&q.chance(.3))){sendOrder(n,foe,'peace');return}
  if(foe===me&&(n.asked||0)<S.mo&&(age>=14&&w<.8&&q.chance(.08)||(n.taken||0)>=2)){const won=(n.taken||0)>=2;n.taken=0;n.rest=S.mo+10;n.asked=S.mo+20;tell('peace',{n:n.i,won});return}
  if((n.rest||0)>S.mo)return;
  if(n.army>=5&&q.chance(w>1.35?.24:w>.85?.16:.05)){const r=mostWanted(n,foe)||q.pick(sim.own(foe.i));if(r&&S.epoch&&!approach(n,r.id)){n.rest=S.mo+2;return}if(r){n.rest=S.mo+6}if(r)sendOrder(n,foe,'march',r.id,false,r.fort>1&&n.gun>2?1:n.horse>4?2:0)}
  return}
 const bold=boldness(n);if(q.chance(.013*bold)&&n.army>=8&&n.stab>45&&(n.rest||0)<S.mo){
  const T=sim.neigh(n.i).filter(i=>i>=0&&!sim.P(n.i,i).al&&S.N[i].alive&&!S.N[i].deterrent&&!cold(n,S.N[i])&&!sim.deal(n.i,i,'nap')&&!S.trades.some(t=>t.includes(n.i)&&t.includes(i)&&bold<.7)).map(i=>S.N[i]).map(t=>[weigh(n,t)-sim.O(n.i,t.i)/160,t]).sort((a,b)=>b[0]-a[0])[0];
  if(T&&T[0]>1.12+.5*(1-bold)){worldHeat(1.5);if(T[1]===me&&!S.age.warned?.[n.i]){S.age.warned={...S.age.warned,[n.i]:S.mo};tell('ultimatum',{n:n.i})}else{n.why={i:T[1].i,t:motive(n,T[1])};sendOrder(n,T[1],'war')}}}
 /* no one likes a giant: the neighbors of the largest power find each other */
 if(S.mo%12===n.i%12){const L=sim.live().slice().sort((a,b)=>sim.own(b.i).length-sim.own(a.i).length),big=L[0],mean=S.R.length/L.length;if(n!==big&&(!made()||ruleOf('hard')>1||big!==me)&&sim.own(big.i).length>mean*2.1&&sim.neigh(n.i).includes(big.i)){sim.op(n.i,big.i,-8);const pal=sim.neigh(big.i).map(i=>S.N[i]).filter(b=>b&&b!==n&&b!==me&&b.alive&&b!==big&&!sim.P(n.i,b.i).al&&!sim.war(n.i,b.i)).sort((a,b)=>might(b,big)-might(a,big))[0];if(pal&&q.chance(.18)){sim.P(n.i,pal.i).al=1;if(big===me||sim.neigh(me.i).includes(n.i))log(n.name+' and '+pal.name+' sign a pact against '+big.name+'.')}}
  /* trade where it pays */const t=sim.neigh(n.i).map(i=>S.N[i]).find(b=>b&&b!==me&&b.alive&&!sim.war(n.i,b.i)&&sim.O(n.i,b.i)>-10&&!S.trades.some(z=>z.includes(n.i)&&z.includes(b.i)));if(t&&q.chance(.35)&&S.trades.length<26)S.trades.push([n.i,t.i]);
  /* and terms for the player */if(!sim.war(n.i,me.i)&&q.chance(.22)){const o=sim.O(n.i,me.i);if(o>=45&&!sim.P(n.i,me.i).al)tell('pact',{n:n.i});else if(o>=5&&!S.trades.some(z=>z.includes(n.i)&&z.includes(me.i)))tell('trade',{n:n.i})}}
}
/* what an able minister would buy next, instead of whatever came up */
function ministry(n){const q=luck('min'+n.i),war=sim.atWar(n.i),near=sim.neigh(n.i).filter(i=>i>=0).map(i=>S.N[i]).filter(b=>b.alive&&!sim.P(n.i,b.i).al),fear=Math.max(0,...near.map(b=>might(b,n)))/Math.max(1,might(n,near[0]||n));
 const aim=aimOf(n);if(aim==='sea'&&!war&&G.land[n.cap].coast&&n.fleet<22&&q.chance(.45)&&n.iron>=3)return buy(n,7);if(aim==='conquest'&&q.chance(.34)&&n.army<44&&n.iron>=4)return buy(n,q.pick([4,4,6,5]));if(aim==='learning'&&n.school<14&&q.chance(.4))return buy(n,8);if(aim==='reform'&&n.approval<75&&q.chance(.4))return buy(n,11);if(aim==='fortress'&&n.cash>90&&q.chance(.3)){const r=sim.own(n.i).filter(r=>r.fort<4&&G.adj[r.id].some(e=>S.R[e.r].owner!==n.i)).sort((a,b)=>a.fort-b.fort)[0];if(r){n.cash-=25;r.fort++;return true}}if(aim==='commerce'&&q.chance(.4))return buy(n,q.pick([0,3]));
 if(n.army<6||war&&n.army<30||fear>1.7&&n.army<26){if(n.iron>=2)return buy(n,q.chance(.7)?4:n.iron>=4&&q.chance(.6)?6:5)}
 if(n.grain<14)return buy(n,2);if(n.coal<n.mills+3||n.iron<8)return buy(n,1);if(n.approval<48)return buy(n,11);if(G.land[n.cap].coast&&n.fleet<3+n.temper*6&&q.chance(.3)&&n.iron>=3)return buy(n,7);if(n.temper>.6&&q.chance(.22)&&n.iron>=4)return buy(n,q.pick([4,5,6]));return buy(n,q.weighted([0,3,8,2],j=>[5,n.roads<8?2:.3,n.school<6?2:.4,1][[0,3,8,2].indexOf(j)]))}
function ageAI(n){worksAI(n);if(n.cash>1300)for(const k in branches)if(!branchGate(n,k)&&luck('br'+n.i+k).chance(.16)){raiseBranch(n,k);break}
 if(n.station&&n.cash>2200){const e=current(n),pending=n.plants.some(q=>q.due>S.mo);if(e.supply<e.demand&&!pending){for(const k of['atom','turbine','oil','hydro','coal']){const r=sim.own(n.i).find(r=>!plantGate(n,k,r)&&(k!=='coal'||n.coal>10));if(r){raisePlant(n,k,r);break}}}}}
/* the great wars: two camps form around the strongest rivals */
function greatWar(name){
 S.age.lastGreat=S.mo;
 const L=sim.live().filter(n=>n!==me).sort((a,b)=>might(b,a)-might(a,b)),a=L[0],b=L.slice(1,8).filter(x=>!sim.P(a.i,x.i).al&&!x.deterrent).sort((x,y)=>sim.O(a.i,x.i)-sim.O(a.i,y.i))[0];if(!a||!b)return null;
 const A=[a],B=[b];for(const n of L.slice(1,11)){if(n===b)continue;const x=sim.P(n.i,a.i).al?1:sim.P(n.i,b.i).al?-1:(D.hash(S.seed+name+n.i)%7)-3;if(x>0&&A.length<5)A.push(n);else if(x<0&&B.length<5)B.push(n)}
 for(const p of A)for(const q of A)if(p.i<q.i&&!sim.war(p.i,q.i))sim.P(p.i,q.i).al=1;for(const p of B)for(const q of B)if(p.i<q.i&&!sim.war(p.i,q.i))sim.P(p.i,q.i).al=1;
 for(const p of A)for(const q of B){if(sim.war(p.i,q.i))continue;sim.P(p.i,q.i).al=0;if(p===a||q===b||(p.i+q.i)%3===0)war(p,q)}
 S.age.great={name,a:a.i,b:b.i,A:A.map(n=>n.i),B:B.map(n=>n.i),y:sim.year()};note('war',name);return S.age.great}
/* an attack on your own soil, commanded or left to the generals */
function defended(won){const d=S.arrived,a=S.N[d.a],r=S.R[d.id];return attack(a,r,d.plan||0,won===undefined?undefined:!won,true)}
