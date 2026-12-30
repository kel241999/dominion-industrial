// January 1850 scenario. The atlas retains the twenty alternate-history powers.
const edition=[
 ['United Kingdom','Queen','Victoria','Edward VII',1901],
 ['French Republic','President','Louis-Napoléon Bonaparte','Assembly nominee',1852,'Second Republic'],
 ['Austrian Empire','Emperor','Franz Joseph I','Charles I',1916],
 ['Prussia','King','Frederick William IV','William I',1861,'Constitutional monarchy'],
 ['Russian Empire','Emperor','Nicholas I','Alexander II',1855],
 ['Spain','Queen','Isabella II','Alfonso XII',1868,'Constitutional monarchy'],
 ['Portugal','Queen','Maria II','Pedro V',1853],
 ['Sweden–Norway','King','Oscar I','Charles XV',1859],
 ['Denmark','King','Frederick VII','Christian IX',1863,'Constitutional monarchy'],
 ['Haiti','Emperor','Faustin I','Fabre Geffrard',1859,'Empire','Port-au-Prince'],
 ['Ottoman Empire','Sultan','Abdülmecid I','Abdülaziz',1861],
 ['Qajar Persia','Shah','Naser al-Din Shah','Mozaffar ad-Din Shah',1896],
 ['Maratha Confederacy','Peshwa','Baji Rao II','Nana Sahib',1851,'Restored confederacy (invented)'],
 ['Qing Empire','Emperor','Daoguang','Xianfeng',1850],
 ['Tokugawa Japan','Shogun','Tokugawa Ieyoshi','Tokugawa Iesada',1853],
 ['Joseon','King','Cheoljong','Gojong',1864],
 ['Siam','King','Rama III','Rama IV',1851],
 ['Asante','Asantehene','Kwaku Dua I','Kofi Karikari',1867],
 ['Morocco','Sultan','Moulay Abd al-Rahman','Muhammad IV',1859],
 ['United States','President','Zachary Taylor','Franklin Pierce',1853,'Federal republic','Washington']
];
function startCentury(){
 S.epoch=1850;S.day=18000;S.mo=600;S.wars=[];S.log=[];
 if(made())inventWorld();else
 for(const n of S.N){
 const [name,title,nm,heir,y,gov,city]=edition[n.i];
 Object.assign(n,{name,city:city||n.city,gov:gov||n.gov,cash:650,research:65,iron:50,school:1,steam:1,loom:1,aid:1,press:1,rifles:1,shell:1,thresher:1,roads:2});
 if([0,8].includes(hid(n)))n.emancipated=hid(n)===0?1834:1848;
 n.leader.nm=nm;
 n.office={title,heir,due:(y-1800)*12+(hid(n)===19?2:hid(n)===13?1:0),term:[1,19].includes(hid(n))?48:0,round:0,shift:[0,0],mandate:1,vice:hid(n)===19?'Millard Fillmore':'',nextTitle:[5,6].includes(hid(n))?'King':title};
 if([0,1,19].includes(hid(n)))n.office.session=[660,624,614][[0,1,19].indexOf(hid(n))];
 }
 S.civic.race=slaveLand(me)&&!me.emancipated?28:5;
 for(const r of S.R)if(r.owner===-1){
 r.pop=.15+(r.id%11)/20;r.community={price:95+r.id%8*25,army:4+r.id%12};
 }
 initAge();
 log(made()?'January 1850 · A new century of iron begins. Free settlements offer land treaties.':'January 1850 · Independent settlements offer land treaties. Industrial competition begins.');
}
const specialties={
 Health:[
 ['sanitation','Municipal sanitation',1850,75,490,12,8,0,'roads','Clean water reduces outbreak risk and losses.'],
 ['medicine','Modern medicine',1865,180,1450,18,14,1,'aid','Hospitals limit epidemic deaths and speed recovery.']],
 Industry:[
 ['generator','Electric generators',1866,160,1700,35,12,1,'steel','+£12/month in industrial output.'],
 ['lamp','Incandescent lighting',1879,150,1250,20,10,1,'generator','Night performances attract 25% more visitors.'],
 ['station','Early power stations',1882,280,3500,55,20,2,'generator lamp','+£4 per operating mill.'],
 ['grid','National power grid',1885,500,8000,95,30,3,'station power','+£12 per working mill and +£30/month in city revenue.'],
 ['engine','Internal combustion engine',1876,360,4200,55,24,3,'steel','Required for cars, aircraft and mechanized forces.'],
 ['line','Moving assembly line',1913,550,7200,90,30,3,'engine cars grid','Doubles recruitment batches and accelerates vehicle production.'],
 ['computer','Electronic computers',1946,1250,18500,105,42,5,'grid radio','+£140/month, +15 research and improved broadcasting.']],
 Land:[
 ['minie','Rifled barrels',1850,70,650,16,8,0,'rifles','Longer field range and stronger defensive fire.'],
 ['breech','Breech-loading rifles',1852,115,980,24,10,1,'minie','Faster volleys.'],
 ['repeat','Lever-action repeaters',1866,210,2200,35,16,1,'breech steel','Metallic cartridges and faster squad fire.'],
 ['powder','Smokeless powder',1884,300,3500,40,16,2,'repeat','Improved infantry effectiveness.'],
 ['bolt','Bolt-action repeating rifles',1886,390,4350,48,20,2,'powder repeat','Improved range and fire rate.'],
 ['armored','Armored vehicles',1900,420,5200,70,20,3,'engine armor','Starts armored vehicle production.'],
 ['tank','Tanks',1916,820,10800,100,30,4,'armored line','Upgrades armored formations to tank strength.'],
 ['gatling','Gatling guns',1862,95,900,16,10,1,'minie','Hand-cranked barrels cut down a line. Heavy to move.'],
 ['qf','Quick-firing field artillery',1900,420,4300,60,14,3,'rapid powder','The artillery of the new century. Recoil stays in the barrel, so crews never re-aim.'],
 ['heavy','Heavy howitzers',1904,480,5200,85,18,3,'qf','Shells that open forts and bury trenches.'],
 ['mortar','Trench mortars',1915,340,2600,30,8,3,'qf','Light, fast and close behind the infantry.'],
 ['flame','Flamethrowers',1915,330,2400,24,8,3,'engine','Clears bunkers and houses.'],
 ['flak','Anti-aircraft guns',1915,430,3900,48,12,3,'qf','Guns that point at the sky.'],
 ['smg','Submachine guns',1918,420,3300,32,10,3,'bolt mg','Assault troops for streets and trenches.'],
 ['attank','Anti-tank guns',1928,560,5600,52,12,4,'qf tank','Low, quick guns that stop armor.'],
 ['medium','Medium tanks',1934,980,13500,110,20,4,'tank radio','A turret, a radio and forty kilometres an hour.'],
 ['semi','Self-loading rifles',1936,640,7600,46,14,4,'bolt','Eight shots without working a bolt.'],
 ['heavytank','Heavy tanks',1942,1350,19500,118,24,5,'medium','Slow, thick and very hard to stop.'],
 ['rocketry','Rocket artillery',1941,1050,12800,80,16,5,'heavy radio','A battery’s whole day of shells in ten seconds.'],
 ['bazooka','Shoulder rockets',1942,820,8200,44,12,4,'attank','Any squad can kill a tank.']],
 Sea:[
 ['steamship','Merchant steamships',1850,90,850,18,9,0,'steam','Faster ocean crossings and £5 per sea route.'],
 ['carronade','Carronades',1850,65,590,15,6,0,'gun','Improved naval firepower.'],
 ['torpedo','Self-propelled torpedoes',1866,230,2350,38,18,2,'paddle','Increases naval attack.'],
 ['destroyer','Torpedo-boat destroyers',1893,430,4600,60,16,3,'torpedo','Fast escorts that hunt small boats and submarines.'],
 ['dread','Dreadnoughts',1906,900,12800,118,30,4,'battleship heavy','All big guns, driven by turbines. Every older battleship is obsolete.'],
 ['battleship','Pre-dreadnought steel battleships',1889,550,6900,105,26,3,'armor carronade','Heavy naval support.'],
 ['sub','Submarines',1895,640,7600,90,28,3,'torpedo engine','Naval advantage countered by sonar.'],
 ['carrier','Aircraft carriers',1918,1200,16000,115,38,4,'airforce battleship','Air support at sea.'],
 ['nsub','Nuclear submarines',1955,2400,38000,120,54,6,'plane sub quantum sonar','Long-range naval advantage.']],
 Air:[
 ['plane','Powered airplanes',1903,680,8200,75,26,3,'engine','Starts aircraft production.'],
 ['airforce','Military aviation',1911,820,10500,85,28,3,'plane radio','Deploy aircraft to support ground forces.'],
 ['radar','Radar',1935,950,12400,80,32,4,'plane radio','Reduces opposing air support.'],
 ['sonar','Sonar',1917,760,9200,70,26,3,'plane radio','Counters enemy submarines.'],
 ['fighter','Fighter squadrons',1915,520,5600,50,14,3,'airforce','Guns that fire through the propeller. Contest the sky.'],
 ['bomber','Heavy bombers',1917,840,9800,85,20,4,'airforce','Air strikes that flatten blocks.'],
 ['jets','Military jets',1939,1480,19600,105,36,5,'airforce line','Increases air support strength.'],
 ['heli','Helicopters',1942,1350,16200,80,34,4,'airforce engine','Additional land support.'],
 ['guided','Precision-guided munitions',1943,1780,24500,95,42,5,'airforce radar','Improved air and naval support.'],
 ['civilAir','Commercial aviation',1914,700,9500,65,24,3,'plane','+60% visitors. Eligible for private financing.'],
 ['jetliner','Passenger jetliners',1952,1650,22000,100,36,5,'civilAir jets','Doubles visitor demand. Eligible for private financing.']],
 Society:[
 ['agency','Intelligence service',1850,130,1800,10,12,1,'school','Recruit agents and investigate rivals.'],
 ['radio','Wireless telegraphy',1895,460,5400,35,20,3,'wire generator','Fast overseas messages and shorter command cooldowns.'],
 ['broadcast','Broadcast radio',1920,700,7900,50,24,3,'radio grid','+£45/month and unlocks state broadcasts.'],
 ['tv','Television',1936,1120,14800,75,32,4,'broadcast','+£85/month and stronger propaganda.'],
 ['quantum','Birth of quantum physics',1900,1000,12500,30,36,4,'grid','Requires two eminent scientists. +10 research/month.'],
 ['deterrent','Nuclear deterrent',1945,3500,55000,120,60,7,'quantum plane','Requires four eminent scientists. Discourages AI war declarations.'],
 ['space','Space race',1955,2100,32000,105,48,6,'computer jets','National prestige and a race to launch first.'],
 ['sat','Orbital satellites',1957,2600,41000,110,48,6,'space','Improved intelligence, prestige and communications.']]
};
const techMeta={};
for(const [section,list] of Object.entries(specialties))for(const [k,title,y,r,c,iron,time,teams,deps,desc] of list){
 techMeta[k]={section,teams,deps:deps.split(' ')};
 advances.push([k,title,y,r,c,iron,deps.split(' ')[0],desc]);durations[k]=time
}
function initCentury(){
 S.rivalries??={};S.reports??={};S.network??=[55,55,55];S.broadcasting??=false;
 for(const n of S.N){
 n.lab??={teams:0,stars:0,agents:0,planes:0,cars:0,armor:0,health:100};
 }
}
function researchRate(n){const v=1+n.school+3*n.lab.teams+5*n.lab.stars+15*n.computer+10*n.quantum;return S.epoch?Math.round((v+gadgetMind(n)+skyMind(n))*rgv(n,'mind',1)*mindLaws(n)*(n===me?[1.15,1,.92]:[.92,1,1.15])[ruleOf('hard')]):v}
function hiring(n,k){
 const l=n.lab,cost={teams:350+180*l.teams,stars:2400+1200*l.stars,agents:500+250*l.agents}[k];
 if(n.cash<cost||l[k]>=({teams:8,stars:5,agents:5})[k]||k==='agents'&&!n.agency||k==='stars'&&l.teams<3)return;
 n.cash-=cost;l[k]++
}
function scienceNeeds(n,k){
 const req=techMeta[k]||{teams:({mg:3,cars:3,power:1})[k]||0,deps:[]};
 for(const p of req.deps)if(!n[p])return 'Needs '+advances.find(a=>a[0]===p)[1];
 if(n.lab.teams<req.teams)return 'Needs '+req.teams+' teams';
 let stars=k==='quantum'?2:k==='deterrent'?4:k==='nsub'?3:0;
 return n.lab.stars<stars?'Needs '+stars+' eminent scientists':''
}
function economy(n){
 const l=n.lab,home=n===me,law=home?S.civic.laws:{};
 const output=12*n.generator+30*n.grid+140*n.computer+45*n.broadcast+85*n.tv+Math.min(n.mills,n.coal)*(4*n.station+12*n.grid)+Math.min(40,l.cars);
 return output+Math.floor(sim.own(n.i).reduce((a,r)=>a+r.pop,0)/4)+
 (law.bank?15:0)+(home&&S.trust&&!law.antitrust?20:0)-
 (2*l.teams+4*l.stars+3*l.agents+(home&&S.broadcasting?10:0))-
 (home&&S.network[1]<30?8:0)
}
function outbreak(n){
 const loss=(.15+sim.r.f()*.15)*(n.sanitation?.55:1)*(n.medicine?.18:1)*(S.epoch?healthGuard(n):1);
 let dead=0;
 for(const r of sim.own(n.i)){dead+=r.pop*loss;r.pop*=1-loss}
 n.lab.health=Math.round(100-200*loss);n.stab=Math.max(1,n.stab-Math.ceil(30*loss));
 if(n===me){
 S.lastPlague=S.mo;S.healthNews=sim.r.pick(['Viral epidemic','Plague outbreak'])+' · '+Math.round(loss*100)+'% of the population lost. Industry disrupted.';
 log(S.healthNews)
 }
}
function centuryMonth(n){
 const l=n.lab;
 if(l.health<100)l.health=Math.min(100,l.health+(n.medicine?5:2));
 if(S.mo%6===0&&sim.r.chance((n.sanitation?.009:.045)*(n.vaccine?.5:1)))outbreak(n);
 if(S.mo%3===0){
 for(const [k,v] of [['cars',n.cars],['planes',n.plane],['armor',n.armored]])if(v)l[k]=Math.min(100,l[k]+(n.line?3:1));
 if(n===me&&S.broadcasting){const impact=2+n.tv*2+n.computer;me.approval=C(me.approval+impact,0,100);S.network[2]=Math.max(0,S.network[2]-3)}
 }
 if(n.radio&&S.mo%6===0)n.stab=Math.min(100,n.stab+1);
 if(n.space&&!n.launched){
 n.launched=true;const first=S.spaceWinner==null;
 if(first)S.spaceWinner=n.i;
 n.approval=Math.min(100,n.approval+(first?25:10));n.stab=Math.min(100,n.stab+8);
 log(n.name+(first?' leads the space race.':' enters the space race.'))
 }
 if(n.sat&&S.mo%3===0)n.approval=Math.min(100,n.approval+2);
 if(n===me&&S.mo%6===0)institutionTurn()
}
function combatFactor(n,b,sea){
 const l=n.lab;
 const air=n.airforce*Math.min(l.planes,12)*(.018+.012*n.jets)*(b.radar?.45:1)*(sea?n.carrier:1);
 return 1+air+.1*n.guided+(sea?.09*n.carronade+.13*n.torpedo+.22*n.battleship+(.2*n.sub+.3*n.nsub)*(b.sonar?.3:1):
 .09*n.minie+.08*n.breech+.1*n.repeat+.1*n.powder+.1*n.bolt+.12*n.heli+Math.min(l.armor,12)*(.012+.016*n.tank)+gear(n,sea))+(sea?gear(n,1):0)+.012*Object.keys(n.br||{}).length+(b.br?.guard?-.015:0)
}
/* what a researched and paid-for weapon adds when the generals settle a battle without you */
function gear(n,sea){return sea?.12*(n.destroyer||0)+.3*(n.dread||0):.08*(n.gatling||0)+.2*(n.qf||0)+.16*(n.heavy||0)+.08*(n.mortar||0)+.05*(n.flame||0)+.08*(n.smg||0)+.08*(n.attank||0)+.18*(n.medium||0)+.1*(n.semi||0)+.2*(n.heavytank||0)+.14*(n.rocketry||0)+.07*(n.bazooka||0)+.08*(n.fighter||0)+.14*(n.bomber||0)+.1*(n.codes||0)+.04*(n.barbwire||0)+(S.epoch?.08*birdsUp(n,'camera'):0)}
function politicalPower(n){return n.army+n.fleet*2+n.mills*2+n.lab.planes+n.lab.armor+30*n.deterrent}
function intelligence(n){return 10*n.lab.agents+25*n.sat+10*n.computer+(S.epoch?20*birdsUp(n,'camera'):0)}
function spy(n,b){
 if(!n.agency||!n.lab.agents||n.cash<100||n.lab.lastSpy>S.mo-6||!b.alive||n===b)return;
 n.cash-=100;n.lab.lastSpy=S.mo;
 let id=[n.i,b.i].sort((a,b)=>a-b).join('-'),r=S.rivalries[id]??={score:0};
 r.score+=1;
 const caught=sim.r.chance(C(.4+(intelligence(b)-intelligence(n))/150,.1,.8));
 if(caught){sim.op(b.i,n.i,-18);r.score++;if(n===me||b===me)log('Espionage exposed · '+n.name+' in '+b.name)}
 else{
 const gain=Math.min(150,20+10*b.lab.teams+20*b.lab.stars);n.research+=gain;
 if(n===me){S.reports[b.i]=sim.date()+' · '+b.lab.stars+' eminent scientists · '+(Object.values(b.works).map(w=>w.label).join(', ')||'No active builds')+' · '+(b.deterrent?'Nuclear power':'No deterrent');log('Intelligence from '+b.name+' · +'+gain+' research')}
 if(b===me)log('A research leak benefited '+n.name+'.')
 }
 if(!r.cold&&r.score>=3&&[n,b].every(x=>x.lab.agents>=3&&politicalPower(x)>=30)&&!sim.war(n.i,b.i)){
 r.cold=true;log('Cold war · '+n.name+' and '+b.name+' enter an intelligence rivalry.')
 }
}
function cold(n,b){return !!S.rivalries[[n.i,b.i].sort((a,b)=>a-b).join('-')]?.cold&&!sim.war(n.i,b.i)}
function strategyAI(n){
 const l=n.lab;
 if(n.cash>1100&&l.teams<8)hiring(n,'teams');
 if(n.cash>3000&&l.stars<4&&sim.year()>=1890)hiring(n,'stars');
 if(n.agency&&l.agents<5&&n.cash>950)hiring(n,'agents');
 if(l.agents&&sim.r.chance(.3)){
 const targets=sim.live().filter(b=>b!==n&&!sim.P(n.i,b.i).al&&(cold(n,b)||sim.O(n.i,b.i)<0||b.lab.stars||b.space));
 targets.sort((a,b)=>Number(cold(n,b))-Number(cold(n,a))||politicalPower(b)-politicalPower(a));
 if(targets.length)spy(n,targets[0])
 }
}
const institutions=['Academy of Sciences','Chamber of Commerce','Independent Press'];
function cultivate(i){
 if(me.cash<60||S.visit?.[i]===S.mo)return;
 S.visit??={};S.visit[i]=S.mo;me.cash-=60;S.network[i]=Math.min(100,S.network[i]+12)
}
function institutionTurn(){
 const a=S.network;
 a[0]=C(a[0]+(me.lab.teams?2:-2),0,100);a[1]=C(a[1]+(S.tax===3?-6:1),0,100);a[2]=C(a[2]+(S.civic.laws.sedition?-8:2),0,100);
 if(a[0]>=70)me.research+=55;
 if(a[2]<30)me.approval=Math.max(0,me.approval-5);
 if(!S.civic.laws.antitrust&&me.mills>=6&&!S.trust){S.trust=true;log('A textile monopoly has formed. Review competition law.')}
 if(S.trust&& !S.civic.laws.antitrust)S.civic.legal=Math.min(100,S.civic.legal+4);
 if(me.cash<0&&!S.civic.laws.bank&&S.influence.houses.some(h=>h.wealth>=1.5)&&!S.civic.draft){
 S.civic.staff.minister=true;S.civic.staff.delegate=true;S.civic.draft={k:'bank',due:S.mo+3,sponsored:true};S.civic.lobby=20;log('Millionaires sponsor a reserve bank bill during the debt crisis. Sponsors cover the final vote.')
 }
}
function sponsorAir(k){
 const i=advances.findIndex(a=>a[0]===k),h=S.influence.houses[1];
 if(!['civilAir','jetliner'].includes(k)||!me.plans[k]||me[k]||me.works[k]||h.wealth<1.4||S.civic.laws.disclosure||S.sponsored?.[k])return;
 S.sponsored??={};S.sponsored[k]=true;h.wealth-=.4;me.cash+=advances[i][4]/2;S.civic.legal=Math.min(100,S.civic.legal+12);log('House Mercer supplies half the aviation budget.')
}
function localForces(r){
 return {...me,name:r.nm+' militia',army:r.community.army,gun:1,horse:1,fleet:1,br:{},lab:{armor:0,planes:0},...Object.fromEntries(advances.map(([k])=>[k,0]))}
}
function frontierResult(n,r,won){
 if(won){r.owner=r.ctrl=n.i;r.fort=1;r.inf=1;delete r.community}
 else n.army=Math.max(0,n.army-2);
 const msg=n.name+(won?' took control of ':' was repelled at ')+r.nm;
 log(msg);return msg
}
function resolveSettlement(n,r){
 return frontierResult(n,r,sim.r.r(.7,1.3)*(n.army+n.gun)*combatFactor(n,localForces(r),false)>r.community.army+2)
}
