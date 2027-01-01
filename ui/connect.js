export const kinds={responses:['OpenAI Responses','https://api.openai.com/v1','/responses'],openai:['Chat Completions','https://api.openai.com/v1','/chat/completions'],anthropic:['Anthropic','https://api.anthropic.com/v1','/messages'],gemini:['Gemini','https://generativelanguage.googleapis.com/v1beta',''],dify:['Dify Chatflow','','/chat-messages'],ollama:['Ollama','http://127.0.0.1:11434','/api/chat'],codex:['Codex CLI','',''],mcp:['MCP · HTTP','',''],app:['软件 / 会议链接','','']}
export function safe(url){
 const u=new URL(url)
 if((u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))||u.username||u.password)throw Error('请用 HTTPS 或本机 HTTP 地址')
 return u.href
}
async function request(url,body,headers={},signal){
 let resp
 try{resp=await fetch(safe(url),{method:'POST',headers:{'Content-Type':'application/json',...headers},redirect:'error',signal:signal||AbortSignal.timeout(120000),body:JSON.stringify(body)})}
 catch(e){if(e.name==='AbortError')throw e;throw Error('连接失败。检查地址、网络和服务的跨域许可。')}
 if(!resp.ok)throw Error('请求失败 HTTP '+resp.status)
 return resp
}
export async function ask(c,question,signal){
 if(c.kind==='codex'){
  if(location.hostname!=='127.0.0.1'||location.port!=='8766')throw Error('请在本机启动学院，访问 http://127.0.0.1:8766/ 后连接 Codex。')
  const r=await request(location.origin+'/local/codex',{question},{'X-Academy':'local'},signal)
  const data=await r.json();if(!data.reply)throw Error(data.error||'未收到 Codex 回复');return data.reply
 }
 let {name,kind,key,url}=c
 const suffix=kinds[kind][2]
 const endpoint=url.replace(/\/+$/,'')
 url=endpoint.endsWith(suffix)?endpoint:endpoint+suffix
 let headers=key?{Authorization:'Bearer '+key}:{}
 const messages=[{role:'user',content:question}]
 let body={model:name,messages,stream:false}
 if(kind==='responses')body={model:name,input:question,store:false}
 if(kind==='anthropic'){headers={'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'};body={model:name,messages,max_tokens:1800}}
 if(kind==='gemini'){if(!endpoint.endsWith(':generateContent'))url=endpoint+'/models/'+encodeURIComponent(name)+':generateContent';headers={'x-goog-api-key':key};body={contents:[{parts:[{text:question}]}]}}
 if(kind==='dify')body={inputs:{},query:question,user:c.id,response_mode:'blocking'}
 const data=await (await request(url,body,headers,signal)).json()
 let reply=data.answer||data.message?.content||data.choices?.[0]?.message?.content||data.output_text||
 (data.content||data.candidates?.[0]?.content?.parts||data.output?.filter(o=>o.type==='message').flatMap(o=>o.content)||[]).filter(p=>!p.thought).map(p=>p.text).join('\n')
 if(typeof reply!=='string'||!reply.trim())throw Error('未收到有效文本，请检查协议与模型')
 return reply
}
export async function mcp(c,method,params={}){
 const id=crypto.randomUUID(), notify=method.startsWith('notifications/')
 const headers={Accept:'application/json, text/event-stream'}
 if(c.key)headers.Authorization='Bearer '+c.key
 if(c.session)headers['Mcp-Session-Id']=c.session
 if(c.version)headers['MCP-Protocol-Version']=c.version
 const r=await request(c.url,{jsonrpc:'2.0',method,params,...(notify?{}:{id})},headers,AbortSignal.timeout(45000))
 if(notify)return
 let msg
 if(r.headers.get('Content-Type')?.includes('text/event-stream')){
  const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
  let buf=''
  try{while(!msg){const v=await reader.read();if(v.done)break;buf+=v.value
    const chunks=buf.split(/\r?\n\r?\n/);buf=chunks.pop()
    for(const chunk of chunks){const line=chunk.split(/\r?\n/).filter(x=>x.startsWith('data:')).map(x=>x.slice(5)).join('\n')
      if(line){const part=JSON.parse(line);if(part.id===id)msg=part}}
  }}finally{reader.cancel()}
 }else msg=await r.json()
 if(msg?.id!==id||!msg.result||msg.error)throw Error(msg?.error?.message||'MCP 响应不匹配')
 if(method==='initialize'){c.session=r.headers.get('Mcp-Session-Id');c.version=msg.result.protocolVersion}
 return msg.result
}
export async function connect(c){
 if(c.kind==='app'){c.url=safe(c.url);return}
 if(c.kind!=='mcp'){await ask(c,'请仅回答 OK');return}
 await mcp(c,'initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'Moses Academy',version:'1.0'}})
 await mcp(c,'notifications/initialized')
 c.tools=(await mcp(c,'tools/list')).tools
 if(!Array.isArray(c.tools)||c.tools.some(t=>!t||typeof t.name!=='string'))throw Error('无法读取工具列表')
}