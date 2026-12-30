const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const sources=['physics','audio','ai','modes','state','scenes','render']
const storage=new Map()
const localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const game=sources.map(name=>fs.readFileSync('game/src/'+name+'.js','utf8')).join('\n')
vm.runInNewContext(game+`
reset()
assert.match(render(),/FIRST THROW/)
let deliveries=0
for(let i=0;i<60000&&phase!=='final';i++){
 if(phase==='aim'){plan();deliver()}
 if(phase==='summary'){
  deliveries+=throws
  assert.equal(throws,12)
  assert.ok(render().includes('complete'))
  advance()
 }
 tick()
}
assert.equal(deliveries,48)
assert.equal(tutorial,false)
assert.equal(phase,'final')
assert.equal(historyRows.length,4)
reset()
team=0;weight=10;aim=0;deliver()
while(phase==='slide')tick()
assert.equal(rocks.length,0)
assert.equal(message,'Short of hog line')
assert.match(announcement,/Hog line/)
const a=launch(0,0,65,1),b={...a}
for(let i=0;i<360;i++){glide(a,false);glide(b,true)}
assert.ok(b.x>a.x&&b.y<a.y)
const c=stone(1,400),d=stone(0,445)
c.u=200;collide(c,d)
assert.ok(d.u>190&&c.hit)
hammer=0
rocks=[stone(0,970),stone(0,1020),stone(1,1080),stone(0,1140)]
finishEnd()
assert.equal(score[0],2)
assert.match(announcement,/scores 2/)
assert.equal(hammer,1)
rocks=[];finishEnd()
assert.equal(hammer,1)
assert.match(announcement,/Blank end/)
assert.equal(difficulty,0)
reset()
team=0;prepare()
for(let i=0;i<3;i++){
 preset(i)
 assert.equal(weight,[65,46,88][i])
 assert.ok(render().includes(calls[i]+' line'))
}
const dry=launch(0,0,65,1),wet={...dry}
while(dry.x<900)glide(dry,false)
while(wet.x<900)glide(wet,true)
assert.ok(wet.y-400<(dry.y-400)*.5)
assert.notEqual(wet.angle,0)
// Record a real swept run and send an unswept stone down that lane.
function crossing(){
 const r=launch(1,0,65,1)
 let offset
 for(let i=1;r.u>0;i++){
  glide(r,false,iceTime+i*dt)
  if(r.x>=900&&offset===undefined)offset=r.y-400
 }
 return [r.x,offset,r.y]
}
const baseline=crossing()
reset();aim=0;weight=65;deliver();holding=true
while(phase==='slide')tick()
assert.ok(patches.length>60)
assert.equal(film[0].wet,0)
assert.ok(film.at(-1).wet>60)
const crossed=crossing()
assert.ok(crossed[0]>baseline[0]+50)
assert.ok(crossed[1]<baseline[1]*.6)
assert.ok(crossed[2]<baseline[2])
const firstPatch=patches[0]
const startHeat=heat(firstPatch)
iceTime+=40
assert.ok(heat(firstPatch)<startHeat&&meltAt(firstPatch)>0)
prepare()
assert.ok(render().includes('MELT'))
assert.ok(wetIce().length>0)
newEnd()
assert.equal(patches.length,0)
assert.deepEqual(crossing(),baseline)
assert.equal(zone(59),'FREEZE')
assert.equal(zone(99),'PEEL')
assert.equal(zone(88),'TAKEOUT')
rocks=[stone(0,1100),stone(1,970)]
assert.equal(ranking()[0].team,1)
preset(3)
assert.equal(call,'Freeze')
assert.ok(Math.abs(preview(aim,weight,spin).s.x-924)<3)
assert.match(render(),/NO SWEEP/)
assert.match(render(),/LYING  .  cm/)
team=1;prepare()
assert.match(render(),/Amber intent:/)
reset()
team=1
Math.random=()=>.9
const errors=[0,1,2].map(level=>{
 difficulty=level;plan()
 return Math.abs(aim-lineTo(970,400,65,spin))
})
assert.ok(errors[0]>errors[1]&&errors[1]>errors[2])
end=4;throws=8;score=[2,3];plan()
assert.equal(call,'Guard')
rocks=[stone(0,970)];plan()
assert.equal(call,'Take-out')
active=stone(1,970);rocks=[active];opponents=0;message='At rest'
assert.match(announceResult(),/button/)
opponents=1
assert.match(announceResult(),/take-out/)
opponents=0;active.x=1050;throws=11;hammer=0
assert.match(announceResult(),/steal/)
home()
assert.ok(render().includes('TOURNAMENT'))
assert.equal(puzzles.length,6)
for(let i=0;i<puzzles.length;i++){
 const [,x,y]=puzzles[i]
 let solved=false
 for(const sign of [1,-1]){
  startPuzzle(i)
  spin=sign
  weight=Math.round((Math.hypot(x-115,y-400)-400)/7)
  aim=lineTo(x,y,weight,spin)
  deliver()
  for(let k=0;k<1000&&phase!=='result';k++)tick()
  assert.equal(phase,'result')
  if(earned===3){solved=true;break}
 }
 assert.ok(solved,'Puzzle '+i+' must be solvable')
 const frozen=JSON.stringify([rocks,score,phase])
 toggleReplay()
 playFilm(1)
 assert.equal(cursor,30)
 assert.match(render(),/REPLAY/)
 playFilm(30)
 assert.equal(cursor,-1)
 assert.equal(JSON.stringify([rocks,score,phase]),frozen)
}
assert.equal(JSON.parse(localStorage.getItem('hammer.targets')).join(''),'333333')
startPuzzle(0);weight=10;deliver()
while(phase!=='result')tick()
assert.equal(earned,0)
assert.equal(stars[0],3)
reset()
const noHammer=tealChance()
hammer=0
assert.ok(tealChance()>noHammer)
score=[3,0];assert.ok(tealChance()>80)
home()
const before=record.wins
startMatch(true)
for(let round=0;round<3;round++){
 assert.equal(difficulty,round)
 assert.equal(phase,'aim')
 assert.equal(team,0)
 assert.equal(hammer,1)
 assert.equal(call,'Draw')
 score=[9,1];end=4;phase='summary'
 advance()
 assert.equal(phase,round===2?'final':'between')
 assert.ok(render().includes(round===2?'Champion!':'Round '))
 advance()
}
assert.equal(record.wins,before+3)
assert.equal(record.trophies,1)
assert.ok(record.best>=9)
assert.equal(JSON.parse(localStorage.getItem('houseHammer.v1')).trophies,1)
startMatch(true)
score=[1,2];end=4;phase='summary';advance()
assert.equal(phase,'final')
assert.equal(record.trophies,1)
advance()
assert.equal(phase,'menu')
`+fs.readFileSync('game/src/input.js','utf8')+`
unlock=()=>{}
const key=(key,repeat=false)=>onkeydown({key,repeat})
key('2');assert.equal(difficulty,1)
key('1');assert.equal(difficulty,0)
point=e=>e
const tap=(x,y)=>{onpointerdown({button:0,x,y,pointerType:'touch'});onpointerup()}
tap(300,660);assert.equal(phase,'targets')
assert.ok(render().includes('TARGET CHALLENGE'))
tap(230,260);assert.equal(puzzle,0)
home()
tap(331,500);assert.equal(phase,'aim')
tap(1100,750);assert.equal(phase,'slide')
tap(1100,750);assert.ok(sweeping())
tap(1100,750);assert.ok(!sweeping())
reset()
svg.setPointerCapture=()=>{}
onpointerdown({button:0,x:900,y:401,pointerType:'touch'})
onpointermove({x:900,y:350,pointerType:'touch'})
assert.ok(aim<0)
onpointerup();assert.equal(phase,'slide')
reset()
team=0;prepare();key('4');assert.equal(call,'Freeze');key('2');assert.equal(weight,46)
key('s');assert.equal(weight,45)
deliver();key('s',true);assert.ok(!sweeping())
onkeyup({key:'s'});key('s');assert.ok(sweeping())
tick();assert.ok(spray.length)
assert.ok(render().includes('Sweeping'))
prepare();key('s',true);assert.equal(weight,65)
`,{assert,localStorage,location:{search:''},URLSearchParams,document:{querySelector:()=>({querySelector:()=>({})})},requestAnimationFrame(){}})
console.log('Melt physics, cooling, freeze, ranking, intent, match, six puzzles, replay, odds, tournament, records, touch, calls, AI, commentary, sweep, inputs, collisions and scoring passed')

for(const [i,pattern] of [/CHALLENGE/,/GUARD/,/SWEEPING/,/★★/].entries()){
 const scene=()=>vm.runInNewContext(game+'\nrender()',{location:{search:'?shot='+(i+1)},URLSearchParams})
 const frame=scene()
 assert.match(frame,pattern)
 assert.match(frame,[/Sweep Melts the Sheet/,/SWEEP 0.8 s/,/MELT 100%/,/LYING  .  cm/][i])
 assert.equal(scene(),frame)
}
console.log('Four staged scenes rendered deterministically')

async function testBuild(){
 const dir=fs.mkdtempSync('./.build-test-')
 const previous=process.env.MAKEFUN_OUTPUT_DIR
 try{
  process.env.MAKEFUN_OUTPUT_DIR=dir
  await import('./main.ts?first')
  const snapshot=()=>fs.readdirSync(dir,{recursive:true}).sort().map(name=>{
   const file=dir+'/'+name
   return [name,fs.statSync(file).isFile()?fs.readFileSync(file):null]
  })
  const first=snapshot()
  fs.mkdirSync(dir+'/game/old')
  fs.writeFileSync(dir+'/game/old/stale.js','stale')
  fs.writeFileSync(dir+'/screenshots/stale.jpg','stale')
  await import('./main.ts?second')
  assert.deepEqual(snapshot(),first)
  console.log('Stale output removed, both builds byte-identical')
 }finally{
  if(previous===undefined)delete process.env.MAKEFUN_OUTPUT_DIR
  else process.env.MAKEFUN_OUTPUT_DIR=previous
  fs.rmSync(dir,{recursive:true,force:true})
 }
}
testBuild().catch(error=>{console.error(error);process.exitCode=1})
