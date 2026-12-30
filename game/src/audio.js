let ctx,master,muted=false,loops=[]
function unlock(){
 if(ctx)return ctx.resume()
 ctx=new AudioContext()
 master=ctx.createGain()
 master.connect(ctx.destination)
 const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 loops=[280,3300].map(freq=>{
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  src.buffer=buffer;src.loop=true
  filter.type='bandpass';filter.frequency.value=freq
  gain.gain.value=0
  src.connect(filter).connect(gain).connect(master)
  src.start()
  return gain.gain
 })
}
function sound(speed,sweep){
 if(!ctx)return
 master.gain.value=muted?0:1
 loops[0].setTargetAtTime(speed/820,ctx.currentTime,.04)
 loops[1].setTargetAtTime(sweep?.21+.11*Math.sin(ctx.currentTime*30):0,ctx.currentTime,.03)
}
function clack(force){
 if(!ctx||force<5)return
 for(const hz of [310,940,1740]){
  const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
  osc.frequency.value=hz
  g.gain.value=Math.min(.16,force/1200)
  g.gain.exponentialRampToValueAtTime(.0001,t+.09)
  osc.connect(g).connect(master);osc.start();osc.stop(t+.1)
 }
}
