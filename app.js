const $=s=>document.getElementById(s), main=$('main'),esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const paths=['M3 10 12 3 21 10V21H15V14H9V21H3Z','M12 6Q6 3 2 5V20Q7 18 12 21 17 18 22 20V5Q17 3 12 6V21','M20 10a8 8 0 1 0-15 4L3 21 10 18Q20 19 20 10Z M8 10h.5m3.5 0h.5m3.5 0h.5','M8 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 21V19Q5 13 12 13T19 19V21 M20 6Q25 9 20 12M4 6Q-1 9 4 12','M3 6H9L12 9H21V20H3Z M4 6V4H10L13 6H20V9','M6 3v5M18 3v5M4 8H20V11Q20 17 12 17T4 11ZM12 17v5','M4 12h16M14 6l6 6-6 6','M5 19 19 5M6 5H19V18','M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20','M4 12L10 18 20 6','M12 2 14 9 21 12 14 14 12 22 10 14 3 12 10 9Z']
const icon=(i,w=20)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
const names=['学习首页','课程地图','我的导师','圆桌会议','学习档案','模型接入'],roles=['总导师','数学导师','英语导师','编程导师','研究伙伴'],desc=['规划学习与综合判断','从直觉到数学推导','技术阅读与商务表达','用代码检验你的想法','质疑结论并设计实验']
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function face(i){let color=['#386459','#556983','#ad6546','#484d57','#81648a'][i],hair=['#40362f','#e7dfce','#663d2a','#263531','#342e2b'][i]
return `<svg class="face" viewBox="0 0 80 80"><defs><clipPath id="portrait${i}"><circle cx="40" cy="40" r="40"/></clipPath></defs><g clip-path="url(#portrait${i})"><circle cx="40" cy="40" r="40" fill="${['#dbe9de','#d9e3ec','#f4dfcc','#e8e4d8','#e7dfea'][i]}"/>${i==2||i==4?'<path d="M17 63Q7 3 42 11Q72 12 62 64" fill="'+hair+'"/>':''}<path d="M5 85Q8 58 40 57Q71 57 75 85" fill="${color}"/><path d="M32 49V62L40 69 48 62V48" fill="#d99d77"/><path fill="#fff8e8" d="M29 57 40 67 51 57 49 68 43 67 40 79 37 67 31 68Z"/><path d="M22 33Q21 12 42 15Q62 16 58 35Q65 32 61 41L57 43Q54 58 40 58Q26 58 23 43Q14 36 22 33" fill="#efbb91"/><path fill="${hair}" d="${['M21 39Q11 24 23 18Q24 10 40 11Q58 7 61 23L58 39 53 23Q43 33 25 29Z','M21 40Q11 30 21 22Q19 12 35 13Q40 6 52 14Q64 12 60 38L55 30 51 21Q43 28 26 25Z M24 42Q40 54 56 42Q55 61 40 61Q26 60 24 42','M21 36Q16 11 41 11Q66 13 58 40L54 31Q44 28 38 20Q34 31 21 36','M21 39 17 23 22 23 20 14 31 16 42 8 44 13 56 10 55 15Q67 20 58 37L53 26 27 28Z','M20 34Q15 8 44 10Q65 15 59 39L54 28 44 20 37 28Z'][i]}"/><g fill="#332e2a"><circle cx="32" cy="36" r="1.6"/><circle cx="48" cy="36" r="1.6"/></g><path d="M28 31l6-1M45 30l6 1M40 37l-2 5 3 1M36 48q4 3 9-1" stroke="#754733" fill="none" stroke-linecap="round"/>${i==1||i==3?'<g fill="none" stroke="#253c40" stroke-width="1.7"><circle cx="32" cy="36" r="6"/><circle cx="48" cy="36" r="6"/><path d="M38 36h4"/></g>':''}</g></svg>`}
function campus(){const trees=(n,x,y,s)=>many(n,i=>`<g transform="translate(${x+18*i} ${y+Math.cos(i)*6}) scale(${s*(1+Math.sin(i*45)*.32)})"><path d="M-9 0Q-16-25 0-83Q17-32 9 0" fill="${['#24584e','#417460','#79956e'][i%3]}"/><path d="M0 3V-63L3-11" fill="#153f3b"/></g>`)
return `<svg viewBox="0 0 790 300" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="sky" x2=".2" y2="1"><stop stop-color="#c6ddd8"/><stop offset=".7" stop-color="#fff2d5"/></linearGradient><linearGradient id="dome"><stop stop-color="#98b7a2"/><stop offset=".5" stop-color="#467d75"/><stop offset="1" stop-color="#245858"/></linearGradient><filter id="grain"><feTurbulence baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<path fill="url(#sky)" d="M0 0H790V300H0Z"/><circle cx="354" cy="95" r="48" fill="#ffedb9"/><g fill="#fff9e8" opacity=".8"><path d="M310 80q54-5 73-12 23 0 42-14 30-7 59 11l43 4Z"/><path d="M584 53q43-3 63-12 21-10 36-6 29-22 61 3l50 5Z"/></g>
<path fill="#abc8be" d="M0 160L123 82 226 139 270 124 318 149 429 100 472 118 529 89 655 136 718 101 790 84V233H0Z"/>
<path fill="#79aaa0" d="M0 98L106 131 189 111 261 166 363 190 420 159 496 142 539 119 658 177 711 141 790 120V225H0Z"/>
<path fill="#508878" d="M0 127Q109 150 228 184L379 202 530 184 710 161 790 132V229H0Z"/><path fill="#9ecac2" d="M0 205H790V300H0Z"/>
${many(38,i=>`<path d="M${200+i*57%275} ${208+i*9%88}h${15+i*19%60}" stroke="#f7f2d8" opacity=".72"/>`)}
<path d="M382 214Q529 166 790 160V300H564Q521 238 382 214" fill="#668960"/>${trees(19,453,197,.84)}
<g transform="translate(580 180)"><path d="M-96 14V-40H99V14" fill="#ebdabe"/><path d="M-110-40H109L87-55H-84Z" fill="#437167"/>${many(14,i=>`<path d="M${-90+i*13.5} 6v-29a4 4 0 0 1 8 0V6" fill="#627971"/>`)}
<path fill="#f7e8cb" d="M-37-54V-84H37V-54Z"/>${many(7,i=>`<path d="M${-32+i*10} -57v-16a3 3 0 0 1 6 0V-57" fill="#596c60"/>`)}
<path d="M-41-84Q-40-122 0-131Q40-122 41-84Z" fill="url(#dome)"/><path d="M-7-129V-141L0-150L7-141V-129Z" fill="#2d5a54"/><path d="M0-144V-158" stroke="#806637" stroke-width="2"/>${many(5,i=>`<path d="M0-130Q${(i-2)*14}-117 ${(i-2)*15}-84" fill="none" stroke="#cbd6b6" opacity=".6"/>`)}
<path fill="#345953" d="M-44-85H44V-81H-44Z M-54-46H54V10H-54Z"/>${many(8,i=>`<path d="M${-54+i*14} 10v-55h9V10" fill="#fff1d5"/>`)}
<path d="M-64-44 0-68 64-44Z" fill="#f9e8c3" stroke="#8b8569" stroke-width="2"/><path d="M-44-49 0-64 44-49Z" fill="#c0ae87"/><circle cy="-55" r="4" fill="#fcf2d7"/>${many(4,i=>`<path d="M${-60-4*i} ${11+i*4}H${60+4*i}" stroke="#f5e6c9" stroke-width="3"/>`)}</g>
${trees(4,464,208,.67)}${trees(5,659,203,1.16)}
<path d="M393 216L670 193 790 204V300H464Q552 267 393 216" fill="#a4b57c"/><path d="M552 204Q668 218 531 244T480 305H594Q477 285 584 252T578 204" fill="#edd6a1"/>
<path fill="#4d8066" d="M0 263Q170 230 235 257T401 271Q544 243 570 305H0Z"/>${trees(6,202,265,.69)}<path d="M550 300Q685 204 790 209V300Z" fill="#477357"/>${trees(6,709,262,1.95)}
<path d="M0 281Q140 232 316 293Q414 253 488 300H0ZM605 300Q708 247 790 255V300" fill="#204f44"/>
<g stroke="#305750" fill="none" stroke-width="1.7"><path d="M423 35q6-1 10 4 2-6 9-7M399 52q6-1 9 3 2-5 7-5M461 49q5 0 8 4 3-5 8-6"/></g><path d="M0 0H790V300H0Z" filter="url(#grain)" opacity=".12"/></svg>`}
let state={notes:{},models:[],chats:[]},page=0,role=0,session=null,busy=false,working='',linkLesson=false,halt=false
let draft='',seat=[1,4],assigned={},active=0
const lessonTopic='我希望找到数学与英语比例均衡的课程。讲义 A 是 (2,2)，B 是 (6,0)，查询是 (1,1)。哪种排序更适合我？'
function toast(t){$('toast').textContent=t;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').textContent='',3500)}
async function api(action,p){let r=await fetch('/api/'+action,p?{method:'POST',body:JSON.stringify(p),headers:{'Content-Type':'application/json','X-MO':document.querySelector('meta[name=mo]').content}}:{});let a=await r.json();if(!r.ok)throw Error(a.error||'请刷新页面');return a}
async function refresh(){state=await api('state');draw()}
function nav(i){return `<button class="nav ${page==i?'active':''}" data-page="${i}">${icon(i)}${names[i]}</button>`}
function go(i){if(busy){toast('讨论进行中，可以先点「本次回复后停止」');return}
page=i;draft='';session=null;working='';linkLesson=false;draw();window.scrollTo(0,0)}
function title(t,r=''){return `<div class="title"><h2>${t}</h2>${r}</div>`}
function link(t,p){return `<button class="link" data-page="${p}">${t} ${icon(6,16)}</button>`}
const launch=`<button data-page="3" class="primary">${icon(3,18)} 发起圆桌</button>`
function head(t,d,b=''){return `<header><div><h1>${t}</h1><p>${d}</p></div>${b}</header>`}
function mentor(i){return `<button class="card" data-mentor="${i}">${face(i)}<span class="arrow">${icon(7,18)}</span><h3>${roles[i]}</h3><span class="small">${desc[i]}</span></button>`}
function saved(n){return state.chats.slice(0,n).map(c=>`<button class="list" data-chat="${esc(c.id)}">${icon(c.group?3:2)}<div><b>${esc(c.topic.slice(0,47))}</b><small>${c.time} · ${c.group?'圆桌会议':'导师对话'} · ${c.items.length} 条消息</small></div>${icon(7,16)}</button>`).join('')||'<p class="empty">和导师交流后，可以在这里继续上次的讨论。</p>'}
let tasks=['判断哪份讲义更合适','完成点积与余弦实验','用英语说明你的选择','审查 AI 的财报摘要']
function progress(){return (state.notes.done||[]).filter(Boolean).length}
function nextTask(){return tasks.findIndex((_,i)=>!state.notes.done?.[i])}
function tasklist(){return tasks.map((x,i)=>`<button class="list" data-task="${i}"><span class="num">${state.notes.done?.[i]?icon(9):'0'+(i+1)}</span><div><b>${x}</b><small>${['直觉判断 · 5 分钟','动手计算 · 25 分钟','技术表达 · 15 分钟','商业与金融 · 20 分钟'][i]}</small></div>${icon(6,16)}</button>`).join('')}
function home(){let d=new Date(),hour=d.getHours()
return head((hour<6?'夜深了':hour<12?'早上好':hour<18?'下午好':'晚上好')+'，小mo',d.toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'}),launch)+
`<section class="hero">${campus()}<div><div class="kicker">${icon(1,18)}　今日课程　 /　01</div><h2>AI 检索与商业判断</h2><p>从向量排序到财报分析，亲手验证 AI 的结论。</p><div class="actions"><button class="primary" data-page="1">${progress()==4?'复习课程':progress()?'继续学习':'开始学习'} ${icon(6,18)}</button><a class="link" href="/lesson.pdf" target="_blank">查看讲义 ${icon(7,16)}</a></div></div></section>`+
title('我的导师',link('全部导师',2))+'<div class="cards">'+many(4,mentor)+'</div><div class="grid"><div>'+title('今日计划',`<span class="pill">${progress()} / 4 已完成</span>`)+'<div class="panel" style="padding-top:6px">'+tasklist()+'</div></div><div>'+title('最近讨论',link('学习档案',4))+'<div class="panel">'+(state.chats.length?saved(2):`<span class="mini">Discussion</span><h3>两种算法，谁更懂你？</h3><p>邀请数学导师与研究伙伴相互质疑，再听总导师的总结。</p><button class="link" id="sample">带着课题开会 ${icon(6,16)}</button>`)+'</div></div></div>'}
function map(){let n=state.notes
return head('课程地图','AI 研发与商业决策 · 英语考试可作为阶段测评',`<a class="secondary" href="/lesson.pdf" target="_blank">打开四页讲义 ${icon(7,17)}</a>`)+`<div class="chat"><section class="panel"><h3>AI 检索与商业判断</h3>${tasklist()}<div class="tip">完成 ${progress()} / 4　·　自主记录<br>下一步用英文财报检验 AI 的计算与判断。</div></section>
<section class="panel lesson"><span class="kicker">LESSON 01　 /　0${active+1}</span><h2>${tasks[active]}</h2>
${[`<p>你想同时学数学和英语，希望找到两科比例均衡的讲义。用一对数字分别表示数学和英语的内容量。查询向量是 (1, 1)。</p><h3>在计算前，先给出判断。</h3>${['A　双语数学入门　(2, 2)','B　数学专题　(6, 0)'].map((x,i)=>`<button class="option ${n.choice==i?'picked':''}" data-answer="${i}">${x}</button>`).join('')}<p id="feedback">${n.choice==null?'如果 B 的内容量再扩大十倍，你会改变决定吗？':feedback(n.choice)}</p>`,
`<p>点积把对应位置的数相乘再相加。余弦相似度把点积除以两个非零向量的长度之积。向量长度是各分量平方和的平方根。</p><div class="tip">q = (1, 1)　 A = (2, 2)　 B = (6, 0)</div><label>将 B 放大 <b id="factor">1</b> 倍<input type="range" min="1" max="10" value="1" id="scale"></label><div id="calc">${calc(1)}</div><p>为什么 B 的分数变高了，方向却没有改变？如果只看内容总量呢？</p><a href="/lab" target="_blank" class="link">阅读 Python 实验代码 ${icon(7,16)}</a>`,
`<p>同事问你 <b>Why did you choose cosine similarity?</b></p><p>用英文写两句话，一句解释你的目标，另一句说明在什么情况下你会换一种方法。</p><div class="tip">direction　方向　　 length　长度<br>dot product　点积　　 cosine similarity　余弦相似度</div><p>下次独立复测：q=(2,1)，P=(4,2)，R=(7,0)。两种方法的第一名分别是谁？把 P 加倍会怎样？</p>`,
`<p>你在开发一个财报分析助手。以下是虚构公司的两年数据，单位为百万元。</p>
<div class="tip">Revenue rose from 100 to 120. Operating expenses rose from 80 to 105. Assume no other costs.<br>收入从 100 增至 120，营业费用从 80 增至 105。假设没有其他成本。</div>
<h3>质疑 AI 的结论</h3><p>AI 写道 “Revenue grew by 20%, so profitability improved.” 先计算两年的营业利润和利润率。请用英文向合伙人解释这句话是否成立。</p>
<details><summary>核对计算</summary><p>利润从 20 降至 15，利润率从 20% 降至 12.5%，减少 7.5 个百分点。收入增长无法单独证明盈利能力改善。</p></details>
<h3>把错误变成测试</h3><p>设计一条程序检查规则。当收入增加却利润率下降时，系统应如何标记这条摘要？再给出一个能让你的规则误判的例子。</p>`][active]}
<div class="stack"><label>我的思考<textarea id="note" placeholder="保留第一次判断、理由或反例…" maxlength="5000">${esc(n.entries?.[active])}</textarea></label><div class="actions"><button class="primary" id="done">${n.done?.[active]?'保存并继续':'完成这一步'}</button><button class="secondary" id="save">保存笔记</button><button class="link" id="sample">请圆桌讨论 ${icon(3,16)}</button></div><p class="small" id="saveinfo">笔记保存在本机。发起讨论仅附上本课例题。</p></div></section></div>`}
const feedback=i=>i==0?'A 的两科比例与查询一致。下一步试试不同的评分规则。':'B 的总量更高，但英语为零。思考一下，内容量和学科比例是同一件事吗？'
const calc=k=>`<div class="panel">A　点积 4　　　余弦 1.000<br>B　点积 ${6*k}　　　余弦 0.707</div>`
function saveForm(done=false){let n=state.notes;n.entries??=[];n.done??=[];n.entries[active]=$('note').value;if(done)n.done[active]=true;return api('notes',n)}
function select(r){const fallback=state.models[0]?.id
const selected=state.models.some(m=>m.id===assigned[r])?assigned[r]:fallback
return `<select aria-label="${roles[r]}的模型" data-assign="${r}">${state.models.map(m=>`<option ${selected==m.id?'selected':''} value="${esc(m.id)}">${m.kind=='local'?'本机':m.kind==='codex'?'会员':'API'} · ${esc(m.label)}</option>`).join('')||'<option value="">未接入</option>'}</select>`}
function messages(){return (session?.items||[]).map(z=>z.role<0?`<div class="body mine">${esc(z.text)}</div>`:`<div class="msg"><div class="actions">${face(z.role)}<b>${roles[z.role]}</b><small>${esc(z.model)}　${({first:'立论',judge:'总结',debate:'质疑'})[z.mode]||''}</small></div><div class="body">${esc(z.text)}</div></div>`).join('')}
function meeting(group){return head(group?'圆桌会议':'我的导师',group?'先立论，再质疑，最后由总导师归纳分歧。':'选择一位导师，带着自己的判断来讨论。','<button class="secondary" id="reset">＋ 新讨论</button>')+
(!group?'<div class="actions" style="margin-bottom:16px">'+roles.map((x,i)=>`<button class="${role==i?'primary':'secondary'}" data-mentor="${i}">${x}</button>`).join('')+'</div>':'')+
`<div class="chat"><div class="panel">${group?`<h3>圆桌席位</h3>${[0,1].map(i=>`<div><label>0${i+1}　${i?'质疑':'立论'}<select data-seat="${i}">${roles.slice(1).map((x,j)=>`<option value="${j+1}" ${seat[i]==j+1?'selected':''}>${x}</option>`).join('')}</select></label>${select(seat[i])}</div>`).join('')}<div><label>03　总导师</label>${select(0)}</div>`:`<div>${face(role)}<h3>${roles[role]}</h3><p>${desc[role]}</p>${select(role)}</div>`}<div id="modelstatus" class="tip"></div>${link('管理模型',5)}</div>
<div class="panel"><div class="messages" id="messages">${messages()||`<div class="empty"><h3>${group?'今天想讨论什么？':'小mo，先说说你的想法。'}</h3><p>试试这道课题，或者直接输入自己的问题。</p><button class="option" id="topic">${lessonTopic}</button></div>`}</div><div class="composer"><label><input type="checkbox" id="context" ${linkLesson?'checked':''}>附上第一课例题和数值</label><textarea id="prompt" maxlength="1000" placeholder="${group?'写下议题，或继续追问…':'输入问题，Ctrl + Enter 发送…'}">${esc(draft)}</textarea><div class="row"><small>对话自动保存至本机</small><button class="primary" id="send">${group?'开始本轮讨论':'发送问题'} ${icon(6,16)}</button></div><div class="status" id="working">${esc(working)}</div></div></div></div>`}
function archive(){return head('学习档案','对话与笔记独立保存在本机，换模型后仍可查看。','<button class="secondary" id="export">导出学习记录 ↓</button>')+`<div class="grid"><div class="panel"><h2>讨论记录</h2>${saved(state.chats.length)}</div><div><div class="panel"><h2>课程笔记</h2>${tasks.map((t,i)=>`<button class="list" data-task="${i}"><div><b>${t}</b><div class="body small">${esc(state.notes.entries?.[i]||'尚未填写')}</div></div>${icon(7,16)}</button>`).join('')}</div><div class="panel"><h3>学院资料</h3><a class="list" href="/lesson.pdf" target="_blank">第一课实验手册 ↗</a></div></div></div>`}
function settings(){
 const models=state.models.map(m=>{
  const action=m.kind==='codex'?'<button class="secondary" id="checkCodex">测试 Codex</button>':
   m.kind==='local'?'<span class="dot"></span>':`<button class="link" data-remove="${esc(m.id)}">移除</button>`
  return `<div class="list"><div><b>${esc(m.label)}</b><small class="url">${esc(m.url||'本机 Ollama')}</small></div>${action}</div>`
 }).join('')
 return head('模型接入','在这里测试连接，再到导师或圆桌选择模型。','<button class="secondary" id="refresh">刷新本机模型</button>')+
 `<div class="grid"><div class="panel"><h2>添加 API</h2>
 <form id="connect">
 <label>接口类型<select name="kind" id="kind">
 <option value="responses">OpenAI · Responses</option>
 <option value="openai">Chat Completions · OpenAI / 兼容服务</option>
 <option value="anthropic">Anthropic · Messages</option>
 <option value="gemini">Google · Gemini</option>
 <option value="dify">Dify · Chatflow / Chatbot</option>
 </select></label>
 <label>API 基址或完整接口地址<input type="url" name="url" id="base" autocomplete="off"></label>
 <label><span id="nm">模型 ID</span><input name="name" required maxlength="150" placeholder="按服务商提供的名称填写"></label>
 <label>API Key<input name="key" type="password" required autocomplete="off"></label>
 <p>核对域名后再测试。将发送一句公开测试语，使用一次 API 调用，可能产生费用。密钥仅存于服务内存，重启需重新填写。</p>
 <button class="primary">测试并添加</button></form></div>
 <div class="panel"><h2>当前模型</h2>${models||'<p>请先添加接口或刷新本机模型。</p>'}
 <div class="tip">Codex 使用本机 ChatGPT 登录，消耗会员 Codex 用量。其他 API 使用各自的服务商额度。</div>
 <div id="result" role="status" class="body"></div></div></div>`
}
async function checkConnection(form){
 const button=form?form.querySelector('button'):$('checkCodex')
 const result=$('result')
 button.disabled=true
 result.textContent='正在等待服务返回测试消息…'
 try{
  const payload=form?Object.fromEntries(new FormData(form)):{id:'codex'}
  const response=await api(form?'connect':'check',payload)
  if(form)form.reset()
  state=await api('state')
  if(page===5){
   draw()
   $('result').textContent='已收到回复　'+response.answer
  }
 }catch(error){
  result.textContent=error.message
  toast(error.message)
 }finally{button.disabled=false}
}
function bindConnections(){
 const base=$('base')
 const defaults={responses:'https://api.openai.com/v1',openai:'https://api.openai.com/v1',
  anthropic:'https://api.anthropic.com/v1',gemini:'https://generativelanguage.googleapis.com/v1beta',
  dify:'http://127.0.0.1:8080/v1'}
 function update(){
  const kind=$('kind').value
  base.value=kind==='dify'?'':defaults[kind]
  base.placeholder=defaults[kind]
  base.required=kind==='dify'
  $('nm').textContent=kind==='dify'?'应用显示名':'模型 ID'
 }
 $('kind').onchange=update
 update()
 $('connect').onsubmit=event=>{
  event.preventDefault()
  checkConnection(event.target)
 }
}
function seats(){return [...document.querySelectorAll('[data-assign]')].map(x=>({role:+x.dataset.assign,model:x.value}))}
function modelstatus(){let ids=new Set(seats().map(z=>z.model));$('modelstatus').textContent=!state.models.length?'还没有可用模型，前往模型接入刷新。':(page===3?(ids.size==1?'单模型 · 三种角色':'已分配 '+ids.size+' 个模型接口')+'。每轮最多 3 次调用。请核对计算与来源。':'回复可能有误，请核查关键结论。')}
function draw(){document.querySelector('nav').innerHTML='<div class="eyebrow">我的学院</div>'+many(5,nav);$('bottom').innerHTML=nav(5)+'<div class="user"><span class="avatar">mo</span><div><b>小mo</b><br><small><i class="dot '+(state.models.some(x=>x.kind==='local')?'':'off')+'"></i> '+(state.models.some(x=>x.kind==='local')?'本机模型就绪':'本机模型未连接')+'</small></div></div>'
main.innerHTML=[home,map,()=>meeting(false),()=>meeting(true),archive,settings][page]()
if($('messages')){modelstatus();$('messages').scrollTop=1e6;$('prompt').onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'&&!busy)send()}}
if($('note'))$('note').oninput=()=>{$('saveinfo').textContent='有未保存的修改，请点保存笔记。'}
if($('scale'))$('scale').oninput=e=>{$('factor').textContent=e.target.value;$('calc').innerHTML=calc(+e.target.value)}
if($('connect'))bindConnections()
}
async function send(){if(busy){halt=true;$('send').textContent='本次回复后停止';return}
let text=$('prompt').value.trim(),plan=seats(),group=page==3
if(!text||plan.some(x=>!x.model)){toast('请填写问题并选择模型');return}
let cloud=plan.map(x=>state.models.find(y=>y.id==x.model)).filter(x=>x.kind!=='local')
if(cloud.length&&!confirm('本轮将向以下接口提交问题、最近发言及所选例题，Codex 使用会员用量，API 可能产生费用。共 '+cloud.length+' 次外部调用。继续吗？\n'+cloud.map(x=>x.url+' · '+x.label).join('\n')))return
busy=true;halt=false;working='';draft=text
let id=session?.id||crypto.randomUUID()
linkLesson=$('context').checked
document.querySelectorAll('main button:not(#send),main select,main textarea,main input').forEach(x=>x.disabled=true)
$('send').textContent='本次回复后停止'
try{
for(let [i,x] of plan.entries()){
 if(halt)break
 $('working').textContent=(i+1)+' / '+plan.length+'　'+roles[x.role]+' 正在思考，请稍候…'
 session=await api('talk',{...x,id,text,group,new:i===0,lesson:linkLesson,mode:group?['first','debate','judge'][i]:''})
 draft='';$('prompt').value='';$('messages').innerHTML=messages();$('messages').scrollTop=1e6
 state.chats=[session,...state.chats.filter(y=>y.id!==id)]
}
if(halt)working='已停止后续发言，现有回复已保存。'
}catch(e){working=e.message+' 已完成的发言会保留。'}finally{busy=false;draw()}}
document.onchange=e=>{let x=e.target;if(x.dataset.assign!=null){assigned[x.dataset.assign]=x.value;modelstatus()}
if(x.dataset.seat!=null){draft=$('prompt').value;linkLesson=$('context').checked;let i=+x.dataset.seat;if(seat[1-i]==x.value)seat[1-i]=seat[i];seat[i]=+x.value;draw()}}
document.onclick=async e=>{
let b=e.target.closest('button');if(!b||b.type==='submit'&&b.form)return
if(busy){if(b.id==='send')send();else toast('请等待当前回复完成');return}
let a=b.dataset
try{
if(page==1&&b.id!=='done'&&b.id!=='save'&&a.answer==null)await saveForm()
if(a.page!=null){if(a.page==1){active=Math.max(0,nextTask())}go(+a.page)}
if(a.mentor!=null){role=+a.mentor;go(2)}
if(a.task!=null){active=+a.task;go(1)}
if(a.answer!=null){state.notes.choice=+a.answer;await saveForm();draw()}
if(a.remove){await api('remove',{id:a.remove});await refresh()}
if(a.chat){session=state.chats.find(x=>x.id===a.chat);page=session.group?3:2;role=session.items.at(-1).role;working='';draft='';linkLesson=false;draw();window.scrollTo(0,0)}
switch(b.id){
case 'reset':go(page);break
case 'topic':$('prompt').value=lessonTopic;$('context').checked=true;break
case 'sample':{
 const finance=page===1&&active===3
 go(3)
 $('prompt').value=finance?'虚构公司收入由100升到120，营业费用由80升到105，假设无其他成本。AI说收入增长20%说明盈利能力提高。请用计算审查该结论，并设计可复用的检查规则。':lessonTopic
 $('context').checked=!finance
 break
}
case 'checkCodex':await checkConnection();break
case 'send':await send();break
case 'refresh':b.disabled=true;b.textContent='正在检查…';await api('restart',{});await refresh();break
case 'save':await saveForm();$('saveinfo').textContent='笔记已保存到本机';toast('笔记已保存');break
case 'done':await saveForm(true);if(active<tasks.length-1){active++;draw()}else{go(4)}toast('已记录学习进度');break
case 'export':{let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([JSON.stringify({notes:state.notes,chats:state.chats},null,2)],{type:'application/json'}));el.download='MO-01-学习档案.json';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000);break}
}
}catch(err){toast(err.message)}}
refresh().then(()=>{if(!state.models.some(m=>m.kind==='local'))setTimeout(()=>{if(page==0&&!busy)refresh()},12000)}).catch(()=>main.textContent='学院服务尚未就绪。请启动本机学院后刷新。')

