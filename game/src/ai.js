const levels=['Club','League','Championship']
let difficulty=0
const calls=['Draw','Guard','Take-out','Freeze']
const weights=[65,46,88,59]
const zones=[['GUARD',10,53],['FREEZE',54,60],['DRAW',61,72],['TAKEOUT',73,89],['PEEL',90,100]]
function zone(w){return zones.find(z=>Math.round(w)<=z[2])[0]}
function ranking(){return [...rocks].sort((a,b)=>distance(a)-distance(b))}
function intent(){
 return 'Amber intent: '+({'Draw':'draw to the button','Guard':'protect the scoring lane','Take-out':'remove Teal’s closest stone'})[call]
}

// Correct for curl up to the intended contact point, not beyond it.
function lineTo(x,y,w,sign){
 let a=Math.atan2(y-400,x-115)
 for(let k=0;k<3;k++)a+=(y-preview(a,w,sign,x).s.y)/(x-115)
 return a
}
function preset(index){
 call=calls[index]
 weight=weights[index]
 if(index===3){
  const target=ranking()[0]||stone(1,970,400)
  const x=Math.max(650,target.x-46),y=target.y
  let lo=10,hi=100
  for(let i=0;i<10;i++){
   const w=(lo+hi)/2
   aim=lineTo(x,y,w,spin)
   if(preview(aim,w,spin).s.x<x+1)lo=w
   else hi=w
  }
  weight=hi;aim=lineTo(x,y,weight,spin)
  return
 }
 const target=index===2?rocks.filter(r=>r.team!==team).sort((a,b)=>distance(a)-distance(b))[0]:null
 aim=lineTo(target?.x??(index===1?737:970),target?.y??400,weight,spin)
}
function plan(){
 const closest=counting()[0]
 const take=closest?.team===0
 const protect=end>=3&&score[1]>score[0]&&throws>=6
 const guard=!take&&throws<11&&(protect||closest?.team===1&&throws<9)
 const x=take?closest.x:guard?733:970
 const y=take?closest.y:guard&&closest?400+(closest.y-400)*.7:400
 const offsets=take?[0,-12,12,-24,24]:[0,-53,53,-106,106,-150,150]
 let best=Infinity
 for(const sign of difficulty?[-1,1]:[1]){
  for(const offset of offsets.slice(0,[1,3,7][difficulty])){
   let w=take?88:(Math.hypot(x-115,y+offset-400)-400)/7
   if(!take&&patches.length){
    for(let k=0;k<2;k++){
     const angle=lineTo(x,y+offset,w,sign)
     w+=(x-preview(angle,w,sign).s.x)/7
    }
   }
   const a=lineTo(x,y+offset,w,sign)
   const blocked=preview(a,w,sign,x).path.some(point=>{
    const [px,py]=point.split(',').map(Number)
    return rocks.some(r=>(!take||r!==closest)&&Math.hypot(px-r.x,py-r.y)<47)
   })
   const cost=Math.abs(offset)+(blocked?200:0)
   if(cost<best){best=cost;aim=a;weight=w;spin=sign}
  }
 }
 aim+=(Math.random()-.5)*[.092,.026,.008][difficulty]
 weight=Math.min(100,weight+(Math.random()-.5)*[8,2,.6][difficulty])
 call=take?'Take-out':guard?'Guard':'Draw'
 message=levels[difficulty]+' CPU'
}
