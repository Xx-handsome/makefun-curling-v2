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
 body+=dot(970,400,192,white)+dot(970,400,189,'#2764ab')+dot(970,400,143,white)+dot(970,400,95,'#ef5360')+dot(970,400,46,white)+dot(970,400,9,ink)
 body+=group('',rect(30,399,1220,2,ink)+rect(969,141,2,518,ink)+rect(1195,141,2,518,ink),.4)
 for(const x of [275,620]){
  body+=rect(x-5,140,10,520,'#eb5060')
  for(const y of [184,615])body+=group(`translate(${x-14} ${y}) rotate(-90)`,label(0,0,'HOG',14,'#a23549','middle'))
 }
 for(let i=0;i<60;i++)for(const y of [148,635])body+=rect(50+i*20,y,2,i%5?9:17,'#759cba')
 for(const y of [343,416])body+=rect(70,y,23,41,ink,6)+rect(74,y+4,8,33,'#506780',3)
 body+=group('translate(440 304) skewX(-12)',label(0,0,'H &amp; H',51,ink,'middle')+label(0,24,'C U R L I N G   •   0 1',13,ink,'middle'),.15)
 return body
}
const ice=rinkArt()
function drawRock(s){
 const c=colors[s.team],dark=s.team?'#8e4208':'#004f52'
 return move(s.x,s.y,dot(2,5,24,'#204466','none').replace('<circle','<circle opacity=".27"')+
 dot(0,2,23,'url(#metal)',ink,2)+dot(0,-2,20,'url(#t'+s.team+')',dark,2)+
 dot(0,-2,15,'none',c,2)+group('rotate('+s.angle+')',rect(-14,-4,29,11,dark,5)+rect(-15,-8,29,10,c,5)+rect(-12,-7,22,3,white,2)))
}
function brushTrail(){
 let body=''
 for(const [i,p] of trail.entries()){
  body+=group(`translate(${p.x} ${p.y}) rotate(${i%2?14:-14})`,rect(-4,-32,9,64,'#10cfc8',3)+rect(-2,-29,3,58,white,1),.14+.61*i/trail.length)
 }
 if(sweeping()){
  const y=active.y+Math.sin(active.x*.16)*21
  body+=group(`translate(${active.x+48} ${y}) rotate(31)`,rect(-6,-126,12,130,ink,4)+rect(-3,-100,6,90,mint)+rect(-14,-32,28,64,ink,6)+rect(-10,-28,20,56,mint,4)+rect(-6,-24,5,48,white,2))
  for(let i=0;i<25;i++)body+=dot(active.x+29+i*37%63,y-45+i*i%98,i%3+1,white)
 }
 return body
}
function guide(){
 const {s,path:points}=preview(aim,weight,spin)
 return `<polyline points="${points.join(' ')}" fill="none" stroke="#092b4b" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 13"/>`+
 dot(s.x,s.y,24,'none',ink,3)+dot(s.x,s.y,6,ink)+
  move(143,330,rect(0,0,135,32,ink,8)+label(67,22,call+' line',16,colors[team],'middle'))+drawRock(stone(team))
}
function scoreboard(){
 let body=group('translate(36 0) skewX(-9)',label(10,61,'HOUSE',39)+label(10,96,'&amp; HAMMER',29,mint))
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
 body+=label(354,694,announcement,18,white)
 if(phase==='aim')body+=choices(calls,calls.indexOf(call),33,729,117)
 else body+=label(35,757,sweep?'Sweeping':message,28)
 body+=label(404,735,'WEIGHT',16,fog)+label(690,735,Math.round(weight)+'%',21,white,'end')
 for(let i=0;i<40;i++)body+=rect(405+i*7.2,747,5,25,i<weight*.4?c:'#35506b',2)
 if(phase==='aim')body+=label(525,735,'W / S',15,fog)
 for(const dir of [-1,1]){
  const x=dir<0?730:844
  body+=rect(x,718,104,62,dir===spin?c:'#233e59',12)+label(x+52,757,dir<0?'A   ↶':'D   ↷',23,dir===spin?ink:white,'middle')
 }
 return body+rect(977,718,270,62,sweep?mint:'#213b55',12)+label(1112,756,team?'CPU DELIVERY':phase==='aim'?'RELEASE TO THROW':phase==='slide'?'HOLD  S  •  SWEEP':'SHOT COMPLETE',19,sweep?ink:white,'middle')
}
function overlay(){
 const help=paused||phase==='menu',final=phase==='final'
 let title=paused?'Time out':help?'House &amp; Hammer':final?(score[0]===score[1]?'Match drawn':names[+(score[1]>score[0])]+' wins!'):'End '+end+' complete'
 let panel=rect(0,0,615,456,ink,22)+label(36,63,title,43)
 if(help){
  const tips=['Teal throws six per end. Play four ends against Amber.',
   'Aim with mouse. Pick 1 Draw, 2 Guard or 3 Take-out.',
   'Aiming only: W / S or scroll for weight. A / D for curl.',
   'Release a click to throw. Clear the far hog or hit a stone.',
   'Sliding only: hold S or mouse to sweep farther, straighter.',
   'Score each stone in the house closer than their best.',
   'Other team throws last next end. Blank keeps hammer.']
  tips.forEach((t,i)=>panel+=label(36,100+i*28,t,17,i?white:mint,'start',600))
  panel+=paused?label(36,334,'Opponent   /   '+levels[difficulty],19,mint):choices(levels,difficulty,34,302,184)
 }else{
  panel+=label(36,118,final?score.join('   —   '):winners.length?names[winners[0].team]+'   +'+winners.length:'Blank end',34,final?mint:colors[winners[0]?.team??0])
  panel+=label(36,171,'END',17,fog)+label(488,171,'TOTAL',17,fog)
  for(let i=0;i<4;i++)panel+=label(193+i*77,171,i+1,17,fog)
  names.forEach((name,t)=>{
   panel+=label(36,222+t*52,name,24,colors[t])+label(504,222+t*52,score[t],26)
   historyRows.forEach((row,i)=>panel+=label(193+i*77,222+t*52,row[t],23))
  })
  if(end<4)panel+=label(36,331,'Next hammer   /   '+names[hammer],21,gold)
 }
 const action=paused?'RESUME    /    R TO RESTART':final?'PLAY AGAIN':help?'START MATCH':end===4?'MATCH RESULT':'NEXT END'
 return move(66,172,panel+rect(34,368,547,62,mint,11)+label(308,407,action+'    ›',21,ink,'middle'))
}
function camera(body){
 return shot===3?group('translate(-1010 -360) scale(1.9)',body):body
}
function render(){
 const base=defs+rect(0,0,1280,800,ink)+rect(22,134,1236,532,'#365572',19)
 return base+'<g clip-path="url(#sheet)">'+camera(ice)+'</g><g id="live">'+liveFrame()+'</g>'
}
function liveFrame(){
 let field=brushTrail()
 if(['aim','thinking'].includes(phase))field+=guide()
 for(const r of rocks){
  if(winners.includes(r))field+=dot(r.x,r.y,31,'none',ink,7)+dot(r.x,r.y,31,'none',mint,4)
  field+=drawRock(r)
 }
 for(const p of spray)field+=group('',dot(p.x,p.y,2.4,white,'#83ddec'),p.life/.23)
 field=camera(field)
 const modal=paused||['menu','summary','final'].includes(phase)
 return '<g font-family="Arial, sans-serif">'+scoreboard()+
 '<g clip-path="url(#sheet)">'+field+'</g>'+
 (modal?overlay()+label(640,712,announcement,19,mint,'middle')+label(640,758,'HOUSE  &amp;  HAMMER     /     CLICK OR PRESS ENTER',20,fog,'middle'):controls())+'</g>'
}
