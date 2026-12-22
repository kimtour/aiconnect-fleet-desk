import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {server} from './server.mjs'
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
after(()=>server.close())
const url='http://127.0.0.1:'+server.address().port+'/api/mcp'
async function post(method,params={},id=1,headers={}){
 return fetch(url,{method:'POST',headers:{'Content-Type':'application/json',...headers},
 body:JSON.stringify({jsonrpc:'2.0',method,params,id})})
}
const call=async(name,args)=>(await post('tools/call',{name,arguments:args})).json()
const data=r=>JSON.parse(r.result.content[0].text).data
test('handshake',async()=>{
 assert.equal((await (await post('initialize',{protocolVersion:'2025-03-26'})).json()).result.protocolVersion,'2025-03-26')
 assert.equal((await post('notifications/initialized',{},null)).status,202)
})
test('two read-only tools',async()=>{
 const {result:{tools}}=await (await post('tools/list')).json()
 assert.equal(tools.length,2)
 assert.ok(tools.every(t=>t.annotations.readOnlyHint))
})
test('alert evidence',async()=>assert.deepEqual(data(await call('fleet_alerts',{})).map(r=>r.evidence),['S01','S03','S05']))
test('two alerts',async()=>assert.equal(data(await call('device_snapshot',{id:'LT-01'})).alerts.length,2))
test('healthy',async()=>assert.deepEqual(data(await call('device_snapshot',{id:'LT-02'})).alerts,[]))
test('reject writes and invalid arguments',async()=>{
 for(const [name,args] of [['restart',{}],['device_snapshot',{id:'unknown'}],['fleet_alerts',{extra:1}]]){
 assert.equal((await call(name,args)).error.code,-32602)
 }
})
test('origin restriction',async()=>assert.equal((await post('ping',{},1,{Origin:'https://example.org'})).status,403))

import vm from 'node:vm'
test('page logic with simulated DOM and real local HTTP',async()=>{
 const page=await (await fetch(new URL('/',url))).text()
 const element=()=>({dataset:{},children:[],append(...items){
   for(const item of items){
     this.children.push(item)
     item.remove=()=>{this.children=this.children.filter(child=>child!==item)}
   }
 },
   setAttribute(k,v){this[k]=v},replaceChildren(...items){this.children=items},add(){}})
 const nodes={device:element(),alerts:element(),results:element(),headline:element(),status:element(),chat:element()}
 const document={body:element(),createElement:element,getElementById:id=>nodes[id],querySelector:element}
 const context={document,Option:class{},fetch:(path,opts)=>{
   assert.equal(path,'/api/mcp')
   return fetch(url,opts)
 }}
 vm.runInNewContext(page.split('<script>')[1].split('</script>')[0],context)
 for(let i=0;i<100&&!nodes.results.children.length;i++)await new Promise(r=>setTimeout(r,10))
 assert.equal(nodes.results.children.length,3)
 await nodes.device.onchange({target:{value:'LT-02'}})
 assert.equal(nodes.results.children[0].children[3].textContent,'Healthy')
 if(process.env.TENSORPASS_SITE_KEY){
   nodes.chat.children[0].onclick()
   const button=nodes.chat.children[0]
   document.body.children[1].onerror()
   assert.equal(document.body.children.length,0)
   assert.equal(button.disabled,false)
   button.onclick()
   assert.equal(document.body.children.length,2)
   assert.equal(document.body.children[0].mcp,'/api/mcp')
   assert.equal(document.body.children[1].dataset.siteKey,process.env.TENSORPASS_SITE_KEY)
 }else assert.equal(document.body.children.length,0)
})
