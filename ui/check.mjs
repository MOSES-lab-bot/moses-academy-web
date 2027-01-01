import { strict as assert } from 'node:assert'
import { ask, connect, mcp, safe } from './connect.js'
const base = 'https://academy.example/v1'
for (const [kind, suffix, shape] of [
  ['responses', '/responses', {output:[{type:'message', content:[{text:'ok'}]}]}],
  ['openai','/chat/completions',{choices:[{message:{content:'ok'}}]}],
  ['dify','/chat-messages',{answer:'ok'}],
  ['gemini','/models/test:generateContent',{candidates:[{content:{parts:[{text:'ok'}]}}]}],
  ['anthropic','/messages',{content:[{type:'text',text:'ok'}]}],
  ['ollama','/api/chat',{message:{content:'ok'}}]
]) {
  globalThis.fetch = async (url, opts) => {
    assert.equal(url,base+suffix)
    assert.ok(opts.body.includes('What is 2+2?'))
    assert.ok(!opts.body.includes('fake-key'))
    assert.ok(Object.values(opts.headers).join().includes('fake-key'))
    return Response.json(shape)
  }
  assert.equal(await ask({kind,id:'demo',name:'test',url:base,key:'fake-key'},'What is 2+2?'),'ok')
  console.log(kind, 'passed')
}
const events=[]
globalThis.fetch = async (_,opts) => {
  const {id,method}=JSON.parse(opts.body)
  events.push(method)
  if (method==='initialize') return Response.json({jsonrpc:'2.0',id,result:{protocolVersion:'2025-06-18'}},{headers:{'Mcp-Session-Id':'test-session'}})
  assert.equal(opts.headers['Mcp-Session-Id'],'test-session')
  if (method==='notifications/initialized')return new Response(null,{status:202})
  const result=method==='tools/list'?{tools:[{name:'read'}]}:{content:[{type:'text',text:'found'}]}
  return new Response('data: '+JSON.stringify({jsonrpc:'2.0',id,result})+'\n\n',{headers:{'Content-Type':'text/event-stream'}})
}
const client={url:base,kind:'mcp'}
await connect(client)
assert.equal(client.tools[0].name,'read')
assert.equal((await mcp(client,'tools/call',{name:'read',arguments:{}})).content[0].text,'found')
assert.deepEqual(events,['initialize','notifications/initialized','tools/list','tools/call'])
assert.throws(()=>safe('javascript:alert(1)'))
assert.throws(()=>safe('http://example.com'))
console.log('MCP and link checks passed')
