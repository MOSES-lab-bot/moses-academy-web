;(()=>{
const byId=id=>document.getElementById(id)
let selected='all',limit=12,pending=false,latest=null,poll=null
function node(tag,text,className){const el=document.createElement(tag);el.textContent=text;if(className)el.className=className;return el}
function draw(data){
 latest=data
 const articles=byId('articles')
 articles.replaceChildren()
 const rows=data.items.filter(i=>selected==='all'||i.kind===selected)
 for(const item of rows.slice(0,limit)){
  const article=document.createElement('article'),meta=node('div','','meta')
  meta.append(node('span',item.source),node('span',item.published_at?new Date(item.published_at).toLocaleString('zh-CN'):'原文未标注时间'))
  const heading=document.createElement('h3'),a=node('a',item.title)
  a.href=item.url;a.target='_blank';a.rel='noopener noreferrer'
  heading.append(a)
  const read=node('a',item.kind==='x'?'到 X 阅读原帖 ↗':'阅读发布者原文 ↗','read')
  read.href=item.url;read.target='_blank';read.rel='noopener noreferrer'
  article.append(meta,heading,read);articles.append(article)
 }
 if(!rows.length)articles.append(node('div',selected==='x'&&!data.x_configured?'X 数据源等待接入开发者凭据。你可以先访问 X 的 AI 账号列表。':'尚未获取到条目。请查看来源状态或稍后检查。','empty'))
 if(selected==='x'&&!data.x_configured){
  for(const name of ['OpenAI','AnthropicAI','GoogleDeepMind','huggingface']){
   const link=node('a','@'+name+' ↗')
   link.href='https://x.com/'+name;link.target='_blank';link.rel='noopener noreferrer';link.className='button'
   articles.append(link,document.createTextNode(' '))
  }
 }
 byId('more').hidden=limit>=rows.length
 byId('status').textContent=data.refreshing?'正在检查来源，现有内容可继续阅读。':data.checked_at?'上次检查 '+new Date(data.checked_at).toLocaleString('zh-CN')+' · '+rows.length+' 条':'等待首次获取…'
 byId('source-status').replaceChildren(...data.sources.filter(s=>!s.ok).map(s=>node('p',s.name.replace('official:','')+' · '+s.message,'source-error')))
 clearTimeout(poll)
 if(data.refreshing)poll=setTimeout(()=>load(false),2500)
}
async function load(force=false){
 if(pending||byId('newsPaper').hidden)return
 pending=true;byId('refresh').disabled=true
 try{
  const response=await fetch(force?'/api/news/refresh':'/api/news')
  if(!response.ok)throw Error()
  draw(await response.json())
 }catch{byId('status').textContent='暂时无法连接服务器，请稍后重试。'}
 finally{pending=false;byId('refresh').disabled=false}
}
byId('refresh').onclick=()=>load(true)
document.querySelectorAll('[data-kind]').forEach(button=>button.onclick=()=>{
 selected=button.dataset.kind;limit=12
 document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 if(latest)draw(latest)
})
byId('more').onclick=()=>{limit+=12;if(latest)draw(latest)}
let touchStart=null
document.addEventListener('touchstart',event=>{touchStart=!byId('newsPaper').hidden && document.querySelector('.viewport')?.scrollTop<=2?event.touches[0].clientY:null},{passive:true})
document.addEventListener('touchend',event=>{
 if(touchStart!==null&&event.changedTouches[0].clientY-touchStart>85)load(true)
 touchStart=null
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load()})
new MutationObserver(()=>{if(!byId('newsPaper').hidden)load()}).observe(byId('newsPaper'),{attributes:true,attributeFilter:['hidden']})

})();
