// Run with Node 22.13+ and Chrome on PATH, or set CHROME to its executable.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'
import { createInterface } from 'node:readline'

const profile = mkdtempSync(join(tmpdir(), 'hammer-'))
const chrome = spawn(process.env.CHROME || 'google-chrome', [
  '--headless', '--remote-debugging-port=0', '--user-data-dir='+profile, 'about:blank'
])
let id = 0
try {
  let endpoint = ''
  for await (const line of createInterface({input:chrome.stderr})) {
    if (line.includes('DevTools listening on ')) {
      endpoint = line.split(' listening on ')[1]
      break
    }
  }
  if (!endpoint) throw Error('Chrome did not start')
  const pages = await (await fetch('http://'+new URL(endpoint).host+'/json/list')).json()
  const ws = new WebSocket(pages.find((p)=>p.type==='page').webSocketDebuggerUrl)
  await once(ws,'open')
  function command(method,params={}) {
    return new Promise((resolve,reject)=>{
      const current=++id
      ws.onmessage=e=>{
        const data=JSON.parse(String(e.data))
        if(data.id===current) data.error?reject(data.error):resolve(data.result)
      }
      ws.send(JSON.stringify({id:current,method,params}))
    })
  }
  await command('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
  const url=pathToFileURL(join(import.meta.dirname,'game/index.html')).href
  for(let i=1;i<=4;i++){
    await command('Page.navigate',{url:url+'?shot='+i})
    let ready=false
    for(let retry=0;retry<100&&!ready;retry++){
      await new Promise(resolve=>setTimeout(resolve,50))
      const check=await command('Runtime.evaluate',{
        expression:`location.search==='?shot=${i}' && document.readyState==='complete' && !!document.querySelector('svg text')`
      })
      ready=check.result?.value
    }
    if(!ready) throw Error('Scene failed to load')
    for(let quality=94;quality>=70;quality-=4){
      const image=await command('Page.captureScreenshot',{format:'jpeg',quality})
      const bytes=Buffer.from(image.data,'base64')
      if(bytes.length<=262144){
        writeFileSync(join(import.meta.dirname,'screenshots',i+'.jpg'),bytes)
        break
      }
      if(quality===70)throw Error('Image exceeds size cap')
    }
  }
  ws.close()
} finally {
  if(chrome.exitCode===null && chrome.kill()) await once(chrome,'exit')
  rmSync(profile,{recursive:true,force:true,maxRetries:3})
}
