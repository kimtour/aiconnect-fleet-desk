import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const html = readFileSync(new URL('./index.html',import.meta.url),'utf8')
const key = process.env.TENSORPASS_SITE_KEY || ''
if(key && !/^tpk_[A-Za-z0-9_-]+$/.test(key)) throw Error('Expected a public TensorPass site key')
const rows = [[92,12],[34,63],[58,8],[23,71],[86,41],[49,52]].map(([cpu,free],i)=>({
  id:'LT-0'+(i+1), evidence:'S0'+(i+1), cpu, free,
  alerts:[cpu>=85?'High CPU':'',free<15?'Low disk':''].filter(Boolean)
}))
const tools = [
  ['fleet_alerts','List devices with CPU >= 85% or free disk < 15%. Include both percentages.',{}],
  ['device_snapshot','Read CPU and free disk percentages by laptop ID.',{id:{type:'string',enum:rows.map(r=>r.id)}}]
].map(([name,description,properties])=>({name,description,annotations:{readOnlyHint:true},
  inputSchema:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}}))
function handle(q){
  const id=q?.id??null
  const error=(code,message)=>({jsonrpc:'2.0',id,error:{code,message}})
  const ok=result=>({jsonrpc:'2.0',id,result})
  if(q?.jsonrpc!=='2.0'||typeof q.method!=='string')return error(-32600,'Invalid request')
  if(id===null)return null
  const p=q.params||{}
  switch(q.method){
    case 'initialize':
      return ok({protocolVersion:['2025-11-25','2025-06-18','2025-03-26'].includes(p.protocolVersion)?p.protocolVersion:'2025-06-18',
        capabilities:{tools:{}},serverInfo:{name:'fleet',version:'1.0.0'}})
    case 'ping':return ok({})
    case 'tools/list':return ok({tools})
    case 'tools/call':{
      const a=p.arguments===undefined?{}:p.arguments
      if(!a||typeof a!=='object'||Array.isArray(a))return error(-32602,'Invalid arguments')
      let data
      if(p.name==='fleet_alerts'&&!Object.keys(a).length)data=rows.filter(r=>r.alerts.length)
      if(p.name==='device_snapshot'&&Object.keys(a).length===1)data=rows.find(r=>r.id===a.id)
      if(!data)return error(-32602,'Unknown tool or invalid arguments')
      return ok({content:[{type:'text',text:JSON.stringify({asOf:'2026-12-22T09:00Z',totalDevices:rows.length,data})}]})
    }
    default:return error(-32601,'Unknown method')
  }
}
export const server=createServer(async(req,res)=>{
  const end=(status,data='',type='application/json')=>{
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'})
    res.end(data)
  }
  const host='127.0.0.1:'+req.socket.localPort
  if(req.headers.host!==host||(req.headers.origin&&req.headers.origin!=='http://'+host))return end(403)
  if(req.url==='/'&&req.method==='GET')return end(200,html.replace('SITE_KEY_HERE',key),'text/html;charset=utf-8')
  if(req.url!=='/api/mcp')return end(404)
  if(req.method!=='POST')return end(405)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return end(415)
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){
    body+=part
    if(body.length>16384)return end(413)
  }
  try{
    const response=handle(JSON.parse(body))
    return response?end(200,JSON.stringify(response)):end(202)
  }catch{return end(200,JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}))}
})
if(import.meta.main)server.listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
