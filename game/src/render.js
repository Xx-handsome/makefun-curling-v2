const ink='#0b1b32',white='#f5fbff',fog='#a9c4db',mint='#42edd3',gold='#ffb633'
const colors=[mint,gold],names=['TEAL','AMBER']
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const dot=(x,y,r,c,stroke='none',width=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${width}"/>`
const label=(x,y,t,size=18,c=white,anchor='start',weight=800)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${c}" font-weight="${weight}">${t}</text>`
const group=(transform,body,opacity=1)=>`<g transform="${transform}" opacity="${opacity}">${body}</g>`
const move=(x,y,body)=>group('translate('+x+' '+y+')',body)
const path=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
function gradient(id,...stops){
 return `<linearGradient id="${id}" x2="0%" y2="100%">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
}
const defs='<defs>'+gradient('ice','#b8d8ed','#edf8ff','#d9edf8','#afd2e8')+
 gradient('metal','#fff','#8594a8','#263749','#101a2a')+
 gradient('t0','#adfff3','#04c6ac','#00776f')+gradient('t1','#fff2b6','#ffae14','#d46000')+
 '<clipPath id="sheet">'+rect(29,141,1222,518,'white',14)+'</clipPath></defs>'
function rinkArt(){
 let body=rect(0,0,1280,800,'url(#ice)')
 for(let i=0;i<460;i++){
  const x=i*433%1280,y=i*i*13%521+139
  body+=path('M'+x+' '+y+'l'+(i%90+15)+' '+(i%23-11),i%2?'#c6e0f1':'#fff',1)
 }
 for(let i=6;i>0;i--)body+=group('',dot(970,400,192+i*5,mint),.09)
 body+=dot(970,400,192,white)+dot(970,400,189,'#2764ab')+dot(970,400,143,white)+dot(970,400,95,'#ef5360')+dot(970,400,46,white)+dot(970,400,9,ink)
 body+=group('',rect(30,399,1220,2,ink)+rect(969,141,2,518,ink)+rect(1195,141,2,518,ink),.4)
 for(const x of [275,620]){
  body+=rect(x-5,140,10,520,'#eb5060')
  for(const y of [184,615])body+=group(`translate(${x-14} ${y}) rotate(-90)`,label(0,0,'HOG',14,'#a23549','middle'))
 }
 for(let i=0;i<60;i++)for(const y of [148,635])body+=rect(50+i*20,y,2,i%5?9:17,'#759cba')
 for(const y of [343,416])body+=rect(70,y,23,41,ink,6)+rect(74,y+4,8,33,'#506780',3)
 body+=group('translate(440 304) skewX(-12)',label(0,0,'H &amp; H',51,ink,'middle')+label(0,24,'C U R L I N G   •   0 1',13,ink,'middle'),.15)
 for(let i=0;i<34;i++){
  const x=95+i*137%1090,y=180+i*83%430
  body+=group('translate('+x+' '+y+')',path('M-5 0H5M0 -6V6',white,1.4),.75)
 }
 body+=group('skewX(-31)',rect(623,0,130,800,white)+rect(775,0,30,800,white)+rect(1220,0,64,800,white),.11)
 for(let i=0;i<121;i++){
  const x=35+i*10,y=150+i*37%8
  body+=dot(x,y,7,ink)+dot(x,y-3,4,[mint,white,gold,fog][i%4])
 }
 for(let i=0;i<5;i++){
  const x=35+i*243
  body+=rect(x,154,240,23,i%2?'#214465':ink,3)+label(x+120,171,i%2?'NORTH   •   ARENA':'HOUSE  &amp;  HAMMER',14,i%2?white:mint,'middle')
  body+=group('translate(0 355) scale(1 -1)',rect(x,154,240,18,'#609ab8',3),.19)
 }
 return body
}
const ice=rinkArt()
function drawRock(s){
 const c=colors[s.team],dark=s.team?'#8e4208':'#004f52'
 return move(s.x,s.y,group('',dot(4,7,26,ink),.16)+dot(2,5,24,'#204466','none').replace('<circle','<circle opacity=".27"')+
 dot(0,2,23,'url(#metal)',ink,2)+dot(0,-2,20,'url(#t'+s.team+')',dark,2)+
 dot(0,-2,15,'none',c,2)+group('rotate('+s.angle+')',path('M0 -19V-15M0 11V15',white,3)+rect(-14,-4,29,11,dark,5)+rect(-15,-8,29,10,c,5)+rect(-12,-7,22,3,white,2)))
}
function brushTrail(traces=trail,rock=active,brushed=sweeping()){
 let body=''
 for(const [i,p] of traces.slice(-12).entries()){
  body+=group(`translate(${p.x} ${p.y}) rotate(${i%2?14:-14})`,rect(-4,-32,9,64,'#10cfc8',3)+rect(-2,-29,3,58,white,1),.14+.61*i/traces.length)
 }
 if(brushed){
  const y=rock.y+Math.sin(rock.x*.16)*21
  body+=group(`translate(${rock.x+48} ${y}) rotate(31)`,rect(-6,-126,12,130,ink,4)+rect(-3,-100,6,90,mint)+rect(-14,-32,28,64,ink,6)+rect(-10,-28,20,56,mint,4)+rect(-6,-24,5,48,white,2))
  for(let i=0;i<25;i++)body+=dot(rock.x+29+i*37%63,y-45+i*i%98,i%3+1,white)
 }
 return body
}
function guide(){
 const {s,path:points}=preview(aim,weight,spin,1195,rocks)
 const swept=preview(aim,weight,spin,1195,rocks,.8)
 const compare=phase==='aim'?
  '<polyline points="'+swept.path.join(' ')+'" fill="none" stroke="#008881" stroke-width="4" stroke-dasharray="12 7"/>'+
  group('',drawRock({...swept.s,team}),.52)+dot(swept.s.x,swept.s.y,27,'none','#008881',4)+
  move(298,520,rect(0,0,366,46,ink,12)+label(18,30,'•••   NO SWEEP',17)+label(176,30,'– –   SWEEP 0.8 s',17,mint)):''
 return compare+`<polyline points="${points.join(' ')}" fill="none" stroke="#092b4b" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 13"/>`+
 group('',drawRock({...s,team}),.55)+dot(s.x,s.y,28,'none',ink,3)+dot(s.x,s.y,31,'none',white,2)+
  move(143,330,rect(0,0,135,32,ink,8)+label(67,22,call+' line',16,colors[team],'middle'))+drawRock(stone(team))
}
function scoreboard(){
 if(puzzle>=0)return label(40,53,'TARGET   0'+(puzzle+1)+' / 06',20,mint)+label(40,101,puzzles[puzzle][0],34)+
  label(538,77,'BEST    '+starRow(stars[puzzle]),29,gold)+label(1090,58,'M   SOUND',18)+label(1090,95,'P   HELP',18,fog)
 const chance=tealChance()
 let body=label(30,34,'WIN EST.   '+chance+'%',16,mint)+rect(30,44,207,7,gold,4)+rect(30,44,207*chance/100,7,mint,4)
 for(let i=0;i<4;i++){
  const x=49+i*54
  body+=label(x,73,i+1,14,fog,'middle')
  for(let t=0;t<2;t++)body+=label(x,95+22*t,historyRows[i]?.[t]??'–',18,colors[t],'middle')
 }
 body+=rect(263,21,132,99,'#1c3551',14)+label(329,51,'END',17,fog,'middle')+label(328,96,end+' / 4',35,white,'middle')
 for(let t=0;t<2;t++){
  const x=417+t*327,c=colors[t]
  let card=rect(0,0,307,99,'#142d49',14)+rect(0,10,6,79,c,3)
  card+=label(23,39,names[t],24,c)+label(276,70,score[t],53,white,'end')
  if(t===hammer)card+=label(130,38,'HAMMER',16,gold)
  const left=6-Math.floor((throws+(t===hammer?0:1))/2)
  for(let i=0;i<6;i++)card+=dot(32+i*29,70,9,i<left?c:'none',i<left?c:'#486381',2)
  body+=move(x,21,card)
 }
 return body+label(1090,58,muted?'M   MUTED':'M   SOUND',18)+label(1090,95,'P   HELP   /   II',18,fog)
}
function choices(items,selected,x,y,width){
 return items.map((item,i)=>move(x+i*width,y,
  rect(0,0,width-6,39,i===selected?mint:'#284560',8)+
  label((width-6)/2,25,(i+1)+' '+item,16,i===selected?ink:white,'middle'))).join('')
}
function controls(){
 const c=colors[team],sweep=sweeping()
 let body=label(36,694,names[team]+'   /   '+call.toUpperCase(),18,c)
 const hint=phase==='thinking'?intent():puzzle>=0?announcement:phase==='aim'&&throws===0&&call==='Draw'?'Suggested Draw   •   Tap THROW or drag on ice and release':announcement
 body+='<g id="comment">'+label(354,694,hint,18,white)+'</g>'
 if(ladder)body+=label(1240,694,'CUP   '+(difficulty+1)+' / 3   •   '+levels[difficulty],17,gold,'end')
 if(phase==='aim'&&call==='Draw'&&puzzle<0){
  const ring='<rect x="29" y="725" width="94" height="47" rx="11" stroke="#42edd3" stroke-width="3" fill="none"/>'
  body+=shot?ring:'<g class="pulse">'+ring+'</g>'
 }
 if(phase==='aim')body+=choices(calls,calls.indexOf(call),33,729,92)
 else body+=label(35,757,sweep?'Sweeping':message,28)
 body+=label(405,735,'WEIGHT   /   '+zone(weight),15,fog)+label(690,735,Math.round(weight)+'%',21,white,'end')
 for(let i=0;i<100;i++){
  const tint=['#88bbff','#e2f6ff',mint,gold,'#ff7f64'][zones.findIndex(z=>i+1<=z[2])]
  body+=rect(405+i*2.88,743,3,12,i<weight?tint:'#35506b')
 }
 const labels=[['GUARD',436],['FREEZE',496],['DRAW',553],['TAKEOUT',613],['PEEL',671]]
 labels.forEach(([name,x],i)=>{
  const tint=zone(weight)===name?gold:fog
  body+=label(x,772,name,12,tint,'middle')+label(x,790,zones[i].slice(1).join('–'),13,tint,'middle')
 })
 for(const dir of [-1,1]){
  const x=dir<0?730:844
  body+=rect(x,718,104,62,dir===spin?c:'#233e59',12)+label(x+52,757,dir<0?'A   ↶':'D   ↷',23,dir===spin?ink:white,'middle')
 }
 const ready=!team&&(phase==='aim'||phase==='slide')
 const action=team?'CPU DELIVERY':phase==='aim'?'THROW   ›':phase==='slide'?(tapSweep?'STOP SWEEP':'SWEEP'):'SHOT COMPLETE'
 return body+rect(977,718,270,62,ready?gold:'#213b55',12)+label(1112,758,action,23,ready?ink:white,'middle')
}
function overlay(){
 const help=paused||phase==='menu',final=phase==='final'
 let title=paused?'Time out':help?'House &amp; Hammer':final?(score[0]===score[1]?'Match drawn':names[+(score[1]>score[0])]+' wins!'):'End '+end+' complete'
 if(phase==='between')title='Round '+(difficulty+1)+' won!'
 if(final&&ladder&&score[0]>score[1])title='Champion!'
 let panel=rect(0,0,615,456,ink,22)+label(36,63,title,43)
 if(help){
  const tips=['Teal throws six per end. Play four ends against Amber.',
   'Aim with mouse. 1 Draw, 2 Guard, 3 Takeout, 4 Freeze.',
   'Aiming only: W / S or scroll for weight. A / D for curl.',
   'Release a click to throw. Clear the far hog or hit a stone.',
   'Sliding: tap SWEEP or hold S or mouse on the ice.',
   'Score each stone in the house closer than their best.',
   'Other team throws last next end. Blank keeps hammer.']
  tips.forEach((t,i)=>panel+=label(36,100+i*28,t,17,i?white:mint,'start',600))
  panel+=paused?label(36,334,'Opponent   /   '+levels[difficulty],19,mint)+rect(400,301,179,46,'#284560',12)+label(489,331,'MENU    Q',18,white,'middle'):choices(levels,difficulty,34,302,184)
 }else{
  panel+=(!shot?'<g class="pop">':'<g>')+label(36,118,final||phase==='between'?score.join('   —   '):winners.length?names[winners[0].team]+'   +'+winners.length:'Blank end',34,final?mint:colors[winners[0]?.team??0])+'</g>'
  panel+=label(36,171,'END',17,fog)+label(488,171,'TOTAL',17,fog)
  for(let i=0;i<4;i++)panel+=label(193+i*77,171,i+1,17,fog)
  names.forEach((name,t)=>{
   panel+=label(36,222+t*52,name,24,colors[t])+label(504,222+t*52,score[t],26)
   historyRows.forEach((row,i)=>panel+=label(193+i*77,222+t*52,row[t],23))
  })
  if(ladder&&end===4)panel+=label(36,331,'Tournament   /   '+(difficulty+1)+' of 3    •    '+levels[difficulty],21,gold)
  if(phase==='summary'&&winners.length)panel+=label(551,116,'★'.repeat(Math.min(3,winners.length)),34,gold,'end')
  if(end<4)panel+=label(36,331,'Next hammer   /   '+names[hammer],21,gold)
 }
 const action=paused?'RESUME    /    R TO RESTART':phase==='between'?'PLAY '+levels[difficulty+1].toUpperCase():final?'MAIN MENU':help?'START MATCH':end===4?'MATCH RESULT':'NEXT END'
 return move(66,172,panel+rect(34,361,547,62,mint,11)+label(308,400,action+'    ›',21,ink,'middle'))
}
function camera(){
 const f=replayFrame()
 if(f&&!shot){
  const x=Math.min(895,Math.max(0,1.7*f.focus.x-580))
  const y=Math.min(455,Math.max(100,1.7*f.focus.y-400))
  return 'translate('+(-x)+' '+(-y)+') scale(1.7)'
 }
 if(shot===3)return 'translate(-1010 -360) scale(1.9)'
 if(['summary','between','final'].includes(phase))return 'translate(-486 -192) scale(1.48)'
 if(phase==='settled'&&rocks.includes(active)&&distance(active)<=213){
  const z=.52*Math.sin(Math.PI*timer/.95)**2
  return 'translate('+(-970*z)+' '+(-400*z)+') scale('+(1+z)+')'
 }
 return ''
}
function render(){
 const base=defs+rect(0,0,1280,800,ink)+rect(22,134,1236,532,'#365572',19)
 return base+'<g clip-path="url(#sheet)"><g id="surface" transform="'+camera()+'">'+ice+'</g></g><g id="live">'+liveFrame()+'</g>'
}
function liveFrame(){
 if(phase==='menu')return '<g font-family="Arial, sans-serif">'+hero()+'</g>'
 const wrap=body=>'<g font-family="Arial, sans-serif">'+body+'</g>'
 if(phase==='targets')return wrap(challengeBoard())
 if(replayFrame())return wrap(scoreboard()+replayView(replayFrame()))
 let field=wetIce()+rinkExtras()+brushTrail()
 if(['aim','thinking'].includes(phase))field+=guide()
 for(const r of rocks){
  if(winners.includes(r))field+=dot(r.x,r.y,31,'none',ink,7)+dot(r.x,r.y,31,'none',mint,4)
  field+=drawRock(r)
 }
 for(const p of spray)field+=group('',dot(p.x,p.y,2.4,white,'#83ddec'),p.life/.23)
 field=group(camera(),field)
 const modal=paused||['menu','summary','final','between'].includes(phase)
 return '<g font-family="Arial, sans-serif">'+scoreboard()+
 '<g clip-path="url(#sheet)">'+field+'</g>'+
 tactics()+(phase==='result'?targetResult():modal?overlay()+label(640,760,announcement+'    /    CLICK OR ENTER',19,mint,'middle'):controls())+
 (replayAvailable()?rect(49,604,196,43,ink,12)+label(147,633,'↺   REPLAY   V',19,mint,'middle'):'')+'</g>'
}

function hero(){
 let action=ice+path('M650 480 Q790 432 902 432','#23cedc',54)+path('M650 480 Q790 432 902 432','#ff8748',16)+path('M650 480 Q790 432 902 432','#fff0b2',5)+path('M650 461 Q790 414 902 414',white,3)
 for(let i=9;i>0;i--){
  action+=group('translate('+(902-i*3)+' '+(432+i*i*.005)+') rotate('+(i%2?18:-18)+')',
   rect(-3,-28,7,56,'#12c5c1',3)+rect(-1,-24,2,48,white),.68-i*.005)
 }
 for(const [team,x,y,angle] of [[1,979,336,28],[0,1055,402,-37],[1,884,311,-22],[0,902,432,37],[1,1030,500,62]]){
  action+=drawRock({team,x,y,angle})
 }
 action+=group('translate(946 450) rotate(-32)',rect(-5,0,10,174,ink,5)+rect(-2,10,4,128,mint)+rect(-13,-26,26,56,ink,6)+rect(-9,-22,18,46,mint,4)+rect(-5,-20,4,40,white))
 for(let i=0;i<52;i++)action+=dot(926+i*43%53,401+i*i%95,1+i%3,white)
 const stats=shot?{wins:0,best:0,trophies:0}:record
 let ui=label(70,75,'House &amp; Hammer — Sweep Melts the Sheet',27,gold)
 ui+=group('translate(57 0) skewX(-10)',label(30,229,'HOUSE',133)+label(42,321,'&amp; HAMMER',86,mint))
 ui+=label(70,368,'Sweep to melt a faster lane   •   Match / Tournament / Challenge',18,white)+choices(levels,difficulty,70,399,176)
 ui+=rect(70,468,522,85,mint,18)+label(331,524,'PLAY   ›',42,ink,'middle')
 ui+=rect(70,565,522,58,'#243e5f',15)+label(94,602,'TOURNAMENT',23,gold)+label(566,602,'3 MATCHES   ›',18,white,'end')
 ui+=rect(70,634,522,61,'#16465b',14)+label(94,673,'CHALLENGE',23,mint)+label(566,673,'6 TARGETS   /   '+(shot?12:stars.reduce((a,b)=>a+b,0))+' ★',18,gold,'end')
 ;[['WINS',stats.wins],['BEST SCORE',stats.best],['TROPHIES',stats.trophies]].forEach(([k,v],i)=>{
  ui+=label(70+i*179,733,v,32,i===2?gold:white)+label(70+i*179,758,k,14,fog)
 })
 return group('translate(-1070 -460) scale(2.15)',action)+
 '<path d="M0 0H765L625 800H0Z" fill="#091a32"/><path d="M765 0L625 800" stroke="#42edd3" stroke-width="7"/>'+ui
}

function starRow(n){
 return '★'.repeat(n)+'☆'.repeat(3-n)
}
function challengeBoard(){
 let ui=rect(98,68,1084,659,ink,30)+label(160,143,'TARGET CHALLENGE',49)+
  label(1104,140,stars.reduce((a,b)=>a+b,0)+' / 18 ★',29,gold,'end')+
  label(160,191,'One throw each. Finish within 60, 36 or 16 units for one, two or three stars.',21,fog)
 puzzles.forEach(([name,x,y,guards],i)=>{
  let map=dot(110,0,51,'#3472aa')+dot(110,0,35,white)+dot(110,0,21,'#ed5362')
  for(const [u,v] of guards)map+=dot(110+(u-970)*.24,(v-400)*.24,7,ink)
  map+=dot(110+(x-970)*.24,(y-400)*.24,9,gold,ink,3)
  ui+=move(160+i%3*320,225+Math.floor(i/3)*183,rect(0,0,300,164,'#1c3957',17)+
   label(20,43,'0'+(i+1),19,mint)+label(20,84,name,18)+label(20,129,starRow(stars[i]),25,gold)+move(125,83,map))
 })
 return ui+label(640,680,'‹    MAIN MENU',22,mint,'middle')
}
function targetResult(){
 return rect(85,229,522,246,ink,24)+label(118,290,puzzles[puzzle][0],37)+
 label(118,370,starRow(earned),64,gold)+label(118,430,announcement,23,white)+
 ['Retry   R','Next   ›','All targets'].map((t,i)=>move(180+320*i,695,rect(0,0,285,70,i===1?mint:'#284560',14)+label(142,44,t,23,i===1?ink:white,'middle'))).join('')
}
function rinkExtras(){
 let ui=''
 if(puzzle>=0){
  const [,x,y]=puzzles[puzzle]
  for(const r of [60,36,16])ui+=dot(x,y,r,'#ffb63333',ink,5)+dot(x,y,r,'none',gold,3)
 }
 if(!shot&&tutorial&&call==='Draw'&&phase==='aim'&&!paused&&puzzle<0){
  ui+=move(86,242,rect(0,0,480,112,ink,16)+label(22,34,'FIRST THROW    /    DRAW',18,mint)+
   label(22,66,'Tap THROW to use the ghost stone’s line.',20)+label(22,93,'Drag to aim. Sweep to glide farther.',18,fog))
 }
 return ui
}
function replayView(f){
 let field=wetIce(f.wet,f.time)+brushTrail(f.marks,f.focus,f.brush)
 const points=film.slice(Math.max(0,Math.floor(cursor)-88),Math.floor(cursor)+1).map(s=>s.focus.x+','+s.focus.y)
 field+='<polyline points="'+points.join(' ')+'" fill="none" stroke="#067b95" stroke-width="7" opacity=".6"/>'
 for(const r of f.stones)field+=drawRock(r)
 for(const p of f.snow)field+=dot(p.x,p.y,2.3,white,'#77bbee')
 return '<g clip-path="url(#sheet)">'+group(camera(),field)+'</g>'+
 rect(55,167,290,51,ink,14)+dot(81,192,8,'#ff566a')+label(103,200,'REPLAY    /    0.5×',23)+
 label(49,731,f.brush?'SWEEPING':'LAST SHOT',29,mint)+label(645,729,heatReadout(f.brush?1:f.focus.heat||0),20,gold,'middle')+label(1230,729,'Tap to return   /   V',22,white,'end')+
 rect(50,754,1180,8,'#284560',4)+rect(50,754,1180*(shot?.68:cursor/film.length),8,mint,4)
}

// Batch adjacent samples into one ribbon. Replay uses only samples already deposited.
function wetIce(count=patches.length,time=iceTime){
 let body=''
 for(let i=0;i<count;){
  const start=patches[i],points=[start]
  i++
  while(i<count){
   const p=patches[i],prev=points.at(-1)
   if(p.x<=prev.x||Math.hypot(p.x-prev.x,p.y-prev.y)>17)break
   points.push(p);i++
  }
  const h=heat(points.at(-1),time)
  const line=(dy)=>'M'+points.map(p=>Math.round(p.x)+' '+Math.round(p.y+dy)).join('L')+'h1'
  body+=group('',path(line(0),'#087caa',58)+path(line(0),'#38e6ef',49)+
   path(line(-15),white,5)+path(line(12),white,2),.25+.46*h)
  if(h>.42)body+=group('',path(line(1),'#ff7649',14)+path(line(-2),'#fff4b6',4),h*.85)
  for(let k=0;k<points.length;k+=7){
   const p=points[k]
   body+=group('',path('M'+p.x+' '+(p.y-10)+'l16 -3',white,3),.86)
  }
 }
 return body
}
function heatReadout(h){
 return 'MELT '+Math.round(h*100)+'%    /    FRICTION −'+Math.round(frictionCut(h)*100)+'%    /    CURL −'+Math.round(curlCut(h)*100)+'%'
}
function tactics(){
 if(paused)return ''
 const summary=['summary','final','between'].includes(phase)
 const list=puzzle>=0?[]:ranking()
 let bar=rect(0,0,967,46,ink,11)+label(15,29,'LYING  /  cm',16,fog)
 list.forEach((r,i)=>{
  const x=148+(i%6)*135,y=list.length>6?18+21*Math.floor(i/6):30
  bar+=label(x,y,'#'+(i+1),15,fog)+dot(x+40,y-6,7,colors[r.team])+label(x+56,y,(distance(r)*.96).toFixed(1),17,colors[r.team])
 })
 let out=list.length?move(summary?160:264,summary?677:601,bar):''
 if(!summary){
  const h=sweeping()?1:phase==='slide'||phase==='settled'?active.heat||0:patches.length?heat(patches.at(-1)):0
  out+=move(53,193,rect(0,0,450,39,ink,11)+label(16,26,heatReadout(h),17,h?gold:mint))
 }
 return out
}
