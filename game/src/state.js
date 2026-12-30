let call,announcement,spray=[],opponents
const rinkName=t=>t?'Amber':'Teal'
function announceResult(){
 const leader=counting()[0]
 if(message==='Short of hog line')return 'Hog line wins. That stone comes off.'
 if(rocks.filter(r=>r.team!==team).length<opponents)return 'Clean take-out! One less rival on the ice.'
 if(rocks.includes(active)&&distance(active)<=46)return 'Right on the button. Try beating that!'
 if(leader&&throws>=9&&leader.team!==hammer)return rinkName(leader.team)+' can steal it. Pressure on the hammer!'
 return leader?rinkName(leader.team)+' holds shot stone.':'The house is open.'
}
function burst(x,y,n){
 for(let i=0;i<n;i++){
  const a=i*2.4+x, speed=44+i*7
  spray.push({x,y,u:Math.cos(a)*speed,v:Math.sin(a)*speed,life:.23})
 }
 if(spray.length>50)spray.splice(0,spray.length-50)
}
let phase,end,hammer,team,throws,score,rocks,active,trail,aim,weight,spin,message,timer
let paused=false,brushing=false,holding=false,historyRows=[],winners=[]
function counting(){
 const sorted=rocks.filter(r=>distance(r)<=213).sort((a,b)=>distance(a)-distance(b))
 const rival=sorted.find(r=>r.team!==sorted[0].team)
 return sorted.filter(r=>!rival||distance(r)<distance(rival))
}
let ladder=false,tapSweep=false
const record={wins:0,best:0,trophies:0}
try{
 const saved=JSON.parse(localStorage.getItem('houseHammer.v1'))
 for(const k of Object.keys(record))if(Number.isSafeInteger(saved?.[k]))record[k]=saved[k]
}catch{}
function startMatch(tournament=false){
 ladder=tournament
 if(ladder)difficulty=0
 reset()
}
function home(){
 puzzle=-1;cursor=-1
 paused=ladder=false
 difficulty=0
 phase='menu'
}
function completeMatch(){
 const won=score[0]>score[1]
 if(won)record.wins++
 record.best=Math.max(record.best,score[0])
 if(ladder&&won&&difficulty===2)record.trophies++
 try{localStorage.setItem('houseHammer.v1',JSON.stringify(record))}catch{}
 phase=ladder&&won&&difficulty<2?'between':'final'
 announcement=ladder?(phase==='between'?'Next opponent • '+levels[difficulty+1]:won?'Three wins! Trophy earned.':'Tournament over. Win all three to lift the cup.'):'Match complete'
}
function reset(){
 puzzle=-1;film=[];cursor=-1
 end=1;hammer=1;score=[0,0];historyRows=[]
 paused=false
 newEnd()
}
function newEnd(){
 clearMelt();film=[]
 announcement=rinkName(hammer)+" has last stone. Make it count."
 rocks=[];throws=0;team=1-hammer;winners=[]
 prepare()
}
function prepare(){
 tapSweep=false;spray=[];holding=brushing=false;active=null;trail=[];aim=-.066;weight=65;spin=1
 phase=team?'thinking':'aim'
 timer=1.8;message='Your delivery'
 if(team)plan()
 else preset(0)
 if(throws===11&&counting()[0]?.team===1-hammer)
  announcement=rinkName(1-hammer)+' threatens a steal. One hammer shot left!'
}
function deliver(){
 opponents=rocks.filter(r=>r.team!==team).length
 active=launch(team,aim,weight,spin)
 rocks.push(active)
 phase='slide';throws++
 film=[];steps=0;snapshot()
 if(!team&&puzzle<0){
  tutorial=false
  try{localStorage.setItem('hammer.coached','1')}catch{}
 }
 message='In motion'
}
function finishEnd(){
 winners=counting()
 const points=[0,0]
 announcement='Blank end. The hammer stays put.'
 if(winners.length){
  const t=winners[0].team
  score[t]+=points[t]=winners.length
  announcement=rinkName(t)+(hammer===t?' scores ':' steals ')+winners.length+' this end!'
  hammer=1-t
 }
 historyRows.push(points)
 phase='summary'
}
function advance(){
 if(paused){paused=false;return}
 if(phase==='menu')startMatch()
 else if(phase==='final')home()
 else if(phase==='between'){difficulty++;reset()}
 else if(phase==='summary'){
  if(end===4)completeMatch()
  else {end++;newEnd()}
 }
}
function sweeping(){
 return phase==='slide'&&!team&&!active.hit&&active.u>0&&(holding||brushing||tapSweep)
}
function tick(){
 if(spray.length){
  for(const p of spray){p.x+=p.u*dt;p.y+=p.v*dt;p.life-=dt}
  spray=spray.filter(p=>p.life>0)
 }
 if(phase==='thinking'&& (timer-=dt)<=0)deliver()
 if(phase==='settled'&&(timer-=dt)<=0){
  if(puzzle>=0){finishPuzzle();return}
  if(throws===12)finishEnd()
  else {team=1-team;prepare()}
 }
 if(phase!=='slide')return
 iceTime+=dt
 const sweep=sweeping()
 if(sweep&&(!trail.length||active.x-patches.at(-1).x>=10))deposit(active.x,active.y)
 if(sweep&&(!trail.length||active.x-trail.at(-1).x>4)){
  burst(active.x+40,active.y+Math.sin(active.x*.16)*21,3)
  trail.push({x:active.x,y:active.y})
  if(trail.length>100)trail.shift()
 }
 for(const r of rocks)glide(r,r===active&&sweep)
 for(let i=0;i<rocks.length;i++)
  for(let j=0;j<i;j++)collide(rocks[i],rocks[j])
 rocks=rocks.filter(r=>r.x<1195&&r.x>55&&r.y>168&&r.y<632)
 if(!rocks.includes(active))active.u=active.v=0
 if(++steps%2===0)snapshot()
 if(rocks.some(r=>r.u||r.v))return
 message=rocks.includes(active)?'At rest':'Out of play'
 if(rocks.includes(active)&&active.x-radius<625&&!active.hit){
  rocks=rocks.filter(r=>r!==active)
  message='Short of hog line'
 }
 snapshot()
 announcement=announceResult()
 phase='settled';timer=.95
}
reset()
phase='menu'
