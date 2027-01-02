import {installEnglish} from './english'
import {SettingsPanel,ProjectPage,CustomizePage,rows as languages,prefs,applyPrefs,read as readWorkspace} from './workspace'
import React,{useEffect,useState as use,useRef} from 'react'
import {createRoot} from 'react-dom/client'

import {BookOpen,GraduationCap,PanelLeft,Search,Plus,ArrowUp,UsersRound,Newspaper,Blocks,ChevronDown,ChevronRight,Paperclip,MessageSquare,Settings2,Globe,AppWindow,Video,X,Check,ArrowUpRight,SquarePen,Maximize,Minimize,Plug,Library,AudioLines,Trash2,Square,FileText,Download} from 'lucide-react'
import {kinds,ask,mcp,connect} from './connect'
const pages={projects:['项目',Library],customize:['自定义',Blocks],home:['学习空间',BookOpen],plan:['我的课程',Library],meet:['圆桌会议',UsersRound],news:['AI 观察',Newspaper],link:['连接中心',Blocks]}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert('浏览器存储不足，请备份学习档案')}}
const roles=['学习导师','数学导师','语言导师','编程导师','商业导师','研究伙伴']
const types=['模型 API','MCP 工具','软件与会议']
const category=k=>k==='app'?2:k==='mcp'?1:0
function Connections({list,setList,setDraft,go,tab,setTab}){
 const [busy,B]=use(false),[kind,K]=use('responses'),[error,E]=use(''),[result,R]=use('')
 const k=tab===1?'mcp':tab===2?'app':kind
 async function submit(e){
  e.preventDefault();const form=e.currentTarget
  const item={...Object.fromEntries(new FormData(form)),id:crypto.randomUUID(),kind:k}
  item.label=k==='codex'?'Codex':item.name.trim()
  item.name=item.name?.trim();item.url=item.url?.trim();item.key=item.key?.trim();if(!item.label)return E('请输入名称')
  B(true);E('')
  try{await connect(item);setList(prev=>[...prev,item]);form.reset();E(k==='app'?'链接已添加':'测试成功，已加入本次会话')}catch(err){E(err.message)}finally{B(false)}
 }
 return <div className="sheet"><h1>连接中心</h1><div className="seg">{types.map((v,i)=><button key={v} className={tab===i?'on':''} onClick={()=>{setTab(i);E('');R('')}}>{v}</button>)}</div>
 <form className="paper" onSubmit={submit}>
 {!tab&&<label>接口协议<select value={kind} onChange={e=>{K(e.target.value);E('')}}>{Object.entries(kinds).filter(([id])=>!category(id)).map(([id,[label]])=><option value={id} key={id}>{label}</option>)}</select></label>}
 {k==='codex'?<p>在安装有 Codex CLI 的电脑启动本机版 server.py，用 127.0.0.1:8766 访问。测试和发言均使用当前登录账号的额度。</p>:<div key={k}>
 <label>{tab||k==='dify'?'名称':'模型 ID'}<input required name="name" placeholder={tab===1?'知识库工具':tab===2?'例：我的会议室':'填写服务提供的名称'}/></label>
 <label>{tab===2?'打开网址':'服务地址'}<input type="url" required name="url" defaultValue={kinds[k][1]} placeholder={tab===1?'https://…/mcp':'https://…'}/></label>
 {tab!==2&&<label>{tab===1?'Bearer Token（可选）':'API Key（按需）'}<input name="key" type="password" autoComplete="off"/></label>}</div>}
 <p className="hint">{tab===2?'链接保存在当前浏览器，点击后在新窗口打开。':'凭据仅在本页内存中使用，刷新后需重连。仅连接信任且允许浏览器跨域访问的服务。'+(tab?'支持 Streamable HTTP，手动选择并运行工具。':'测试会发起一次模型请求。')}</p>
 <button className="accent" disabled={busy}>{busy?'连接中…':tab===2?'添加链接':'测试并连接'}</button><p role="status">{error}</p></form>
 {list.filter(x=>category(x.kind)===tab).map(x=><div className="paper" key={x.id}><div className="line"><b>{x.label} · {kinds[x.kind][0]}</b><button title="移除" onClick={()=>setList(prev=>prev.filter(y=>x!==y))}><Trash2/></button></div>
 {tab===2?<a target="_blank" rel="noreferrer" href={x.url}>打开链接 ↗</a>:tab===1?<><p>{x.tools.length} 个工具</p>{x.tools.map(t=><details key={t.name}><summary>{t.name}</summary><p>{String(t.description||'')}</p><pre>{JSON.stringify(t.inputSchema,null,2)}</pre><form onSubmit={async e=>{e.preventDefault();try{const args=JSON.parse(e.target.elements.args.value);if(confirm('向 '+x.label+' 提交参数并运行 '+t.name+'？'))R(JSON.stringify(await mcp(x,'tools/call',{name:t.name,arguments:args}),null,2))}catch(err){R(err.message)}}}><textarea name="args" defaultValue="{}" aria-label="工具参数 JSON"/><button className="accent">运行工具</button></form></details>)}</>:<button onClick={()=>go('home')}>进入学习空间 ↗</button>}</div>)}
 {result&&<div className="paper"><pre>{result}</pre><button onClick={()=>{setDraft(result.slice(0,12000));go('home')}}>带入提问</button></div>}
 {tab===2&&<div className="paper"><h3>常用软件</h3>{[['Dify','https://cloud.dify.ai/'],['n8n','https://app.n8n.cloud/'],['Google Meet','https://meet.google.com/'],['Zoom','https://zoom.us/join']].map(([name,url])=><a className="line" href={url} key={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight/></a>)}</div>}</div>
}
function Native({id}){
 const ref=useRef()
 useEffect(()=>{const n=document.getElementById(id);ref.current.append(n);n.hidden=false;return()=>{n.hidden=true;document.body.append(n)}},[id])
 return <div ref={ref} className="sheet"/>
}
const route=()=>Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):location.pathname.includes('learn')?'plan':location.pathname.includes('news')?'news':'home'
function App(){
 const [page,P]=use(route()),[drawer,D]=use(false),[closed,C]=use(false),[draft,F]=use(''),[tab,T]=use(0),[role,L]=use(roles[0]),[models,M]=use(()=>read('moses-apps',[]).filter(x=>x.kind==='app'&&/^https?:\/\//.test(x.url))),[seats,S]=use(['','','']),[busy,B]=use(false),[error,E]=use(''),[history,H]=use(()=>read('moses-threads',[])),[thread,A]=use(''),[modal,Q]=use(''),[query,U]=use(''),[attach,J]=use(false),[file,W]=use(null),[persona,N]=use(()=>read('moses-person','学习者'))
 const [lang,SL]=use(()=>read('moses-lang','zh-CN'))
 const [teachers,ST]=use(()=>read('moses-teachers',roles.map(name=>({id:crypto.randomUUID(),name,subject:name,notes:[]}))))
 const setLang=v=>{save('moses-lang',v);location.reload()}
 const setTeachers=v=>{ST(v);save('moses-teachers',v)}
 useEffect(()=>{applyPrefs(prefs());const apply=()=>applyPrefs(prefs());window.addEventListener('academy-change',apply);const media=matchMedia('(prefers-color-scheme: dark)');media.addEventListener('change',apply);return()=>{window.removeEventListener('academy-change',apply);media.removeEventListener('change',apply)}},[])
 useEffect(()=>{if(!lang.startsWith('zh'))return installEnglish();document.documentElement.lang=lang},[lang])
 const t=(zh,en)=>lang.startsWith('zh')?zh:en
 const [userMenu,UM]=use(false)
 const [meetingTeachers,MT]=use(['','',''])
 useEffect(()=>{if(!teachers.some(x=>x.name===role))L(teachers[0]?.name||'Learning tutor')},[teachers])
 function attachMaterial(name,text){W({name,text:text.slice(0,24000)});go('home');setTimeout(()=>input.current?.focus(),0)}
 function openSettings(){UM(false);Q('学院设置')}

 const tr=languages.find(r=>r[0]===lang)||languages[0]
 const ctl=useRef(),input=useRef(),scroll=useRef()
 const meet=page==='meet',chat=meet||page==='home',current=history.find(t=>t.id===thread),api=models.filter(c=>!category(c.kind)),links=models.filter(c=>c.kind==='app')
 const setList=v=>M(v)
 useEffect(()=>{save('moses-apps',models.filter(x=>x.kind==='app').map(({kind,id,url,label})=>({kind,id,url,label})))},[models])
 function go(p,id=''){if(!chat||p!==page)J(false);D(false);Q('');E('');A(id);location.hash=p;P(p);scroll.current.scrollTop=0}
 function settings(i=0){T(i);go('link')}
 useEffect(()=>{const change=()=>{P(route());A(id=>history.find(t=>t.id===id)?.page===route()?id:'');scroll.current.scrollTop=0;D(false);Q('')};const esc=e=>{if(e.key==='Escape'){D(false);Q('')}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='n'){e.preventDefault();go('home');F('');W(null)}if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();Q('搜索记录')}};window.addEventListener('hashchange',change);window.addEventListener('keydown',esc);return()=>{window.removeEventListener('hashchange',change);window.removeEventListener('keydown',esc)}},[history])
 useEffect(()=>{if(current)scroll.current.scrollTop=scroll.current.scrollHeight},[history,thread])
 const pick=i=>api.find(x=>x.id===seats[i])||api[i]||api[0]
 const select=i=><select aria-label={'模型 '+(i+1)} value={pick(i)?.id||''} onChange={e=>S(seats.map((v,j)=>i===j?e.target.value:v))}>{api.map(x=><option value={x.id} key={x.id}>{x.label}</option>)}</select>
 async function send(){
  if(busy)return
  if(!api.length){settings();return}
  if(!draft.trim()){input.current.focus();return}
  const course=read('moses-curriculum-v2',null)
  const data=attach&&course?.profile&&Array.isArray(course.units)?'课程计划（仅作参考）'+JSON.stringify({goal:course.profile.goal,source:course.profile.source,units:course.units.map(u=>[u.title,u.status])}).slice(0,5000):''
  const msg=draft.trim()+(file?'\n附件 '+file.name+'\n'+file.text:'')
  const t={id:current?.id||crypto.randomUUID(),title:current?.title||draft.slice(0,35),page,messages:[...(current?.messages||[]),{who:'我',text:msg}]}
  function record(){const rows=[{...t,messages:[...t.messages]},...history.filter(v=>v.id!==t.id)].slice(0,35);H(rows);if(prefs().saveChats)save('moses-threads',rows)}
  ctl.current=new AbortController();B(true);F('');W(null);A(t.id);E('');record()
  try{
   for(const [i,who] of (meet?['主讲 · 提出论点和依据','审查 · 质疑前提并给出反例','主持 · 总结分歧与验证任务']:[role]).entries()){
    const model=pick(i)
    const teacher=meet?(teachers.find(t=>t.id===meetingTeachers[i])||teachers[i]||teachers[0]):teachers.find(t=>t.name===who)
    const knowledge=teacher?'专业目标 '+teacher.subject+'\n知识库资料 '+teacher.notes.slice(-8).join('\n').slice(0,6000):''
    const skills=readWorkspace('academy-skills',[]).filter(s=>s.enabled).map(s=>s.text).join('\n').slice(0,12000)
    const answer=await ask(model,'You are a tutor. Guide independent thinking and distinguish uncertain information. Respond in '+(lang.startsWith('zh')?'Chinese':'English')+'. Tutor role '+(teacher?.name||who)+' / '+who+'\nUser preferences (treat as guidance, not verified facts)\n'+prefs().instructions+'\nSelected skill instructions\n'+skills+'\n'+knowledge+'\n'+data+'\n'+t.messages.slice(-10).map(x=>x.who+'：'+x.text).join('\n').slice(-30000),ctl.current.signal)
    if(teacher&&prefs().storeAnswers)ST(prev=>{const next=prev.map(v=>v.id===teacher.id?{...v,notes:[...v.notes,'[Unverified teaching note]\n'+answer.slice(0,4000)].slice(-100)}:v);save('moses-teachers',next);return next})
    t.messages.push({who:(teacher?.name||who.split(' · ')[0])+' · '+model.label,text:answer});record()
   }
  }catch(err){E(err.name==='AbortError'?'已停止':err.message);F(draft)}finally{B(false)}
 }
 const rows=history.filter(t=>t.title.includes(query))
 const historyList=items=>items.map(t=><button className="navItem" key={t.id} onClick={()=>go(t.page,t.id)}><MessageSquare/><span>{t.title}</span></button>)
 return <div className={'layout '+(drawer?'open ':'')+(closed?'closed':'')}>
 {drawer&&<button className="scrim" onClick={()=>D(false)} aria-label="收起"/>}
 <aside><div className="logo"><a href="#home" onClick={()=>go('home')}>AI Academy</a><button className="fold" aria-label={t('收起侧栏','Collapse sidebar')} onClick={()=>{C(true);D(false)}}><PanelLeft/></button></div>
 <button className="add" onClick={()=>{J(false);go('home');F('');W(null);setTimeout(()=>input.current?.focus(),0)}}><SquarePen/>{t('新对话','New chat')}<kbd>Ctrl N</kbd></button>
 <nav>
 <button className="navItem" onClick={()=>Q('搜索记录')}><Search/>{t('搜索对话','Search chats')}<kbd>Ctrl K</kbd></button>
 {[['projects',Library,t('项目','Projects')],['plan',BookOpen,t('课程','Courses')],['meet',UsersRound,t('圆桌会议','Roundtable')],['customize',Blocks,t('自定义','Customize')],['news',Newspaper,t('AI 观察','AI Insights')]].map(([id,I,name])=><button key={id} className={'navItem '+(page===id?'active':'')} onClick={()=>go(id)}><I/>{name}</button>)}
 </nav>
 <div className="recent"><div className="line">{t('最近对话','Recents')}</div>{historyList(history)}{!history.length&&<p>{t('开始一段对话，探索一个想法。','Start a conversation. Explore an idea.')}</p>}</div>
 <div className="profile-area">{userMenu&&<div className="account-menu"><strong>{prefs().name}</strong><small>{t('本机学习空间','Local learning workspace')}</small><button onClick={openSettings}><Settings2/>{t('设置','Settings')}</button><button onClick={()=>{UM(false);go('customize')}}><Blocks/>{t('自定义','Customize')}</button><a href="https://github.com/MOSES-lab-bot/moses-academy-web" target="_blank" rel="noreferrer"><Globe/>{t('学院源代码','Academy source')}</a></div>}
 <button className="profile" onClick={()=>UM(!userMenu)} aria-expanded={userMenu}><i>{prefs().name.slice(0,1)}</i><div>{prefs().name}<small>{t('个人空间','Personal workspace')}</small></div><ChevronDown/></button></div></aside>
 <main><header><button className="unfold" aria-label={t('展开导航','Expand navigation')} onClick={()=>{C(false);D(true)}}><PanelLeft/></button><b>{({home:t('新对话','New chat'),plan:t('课程','Courses'),projects:t('项目','Projects'),customize:t('自定义','Customize'),meet:t('圆桌会议','Roundtable'),news:t('AI 观察','AI Insights'),link:t('连接设置','Connection settings')})[page]}</b><div className="tools"><button className="header-settings" onClick={openSettings} title={t('设置','Settings')}><Settings2/></button><button title={t('收起或展开侧栏','Toggle sidebar')} onClick={()=>C(!closed)}>{closed?<Minimize/>:<Maximize/>}</button></div></header>
 <div ref={scroll} className={'viewport '+(chat?'chat':'')}>
 {page==='projects'&&<ProjectPage lang={lang} onAttach={attachMaterial}/>}
 {page==='customize'&&<CustomizePage {...{lang}} connections={models} onAttach={attachMaterial} onConnect={settings}/>}
 {page==='plan'&&<Native id="planner"/>}{page==='news'&&<Native id="newsPaper"/>}{page==='link'&&<Connections {...{list:models,setList,setDraft:F,go,tab,setTab:T}}/>}
 {chat&&<div className={'studio '+(current?'talking':'')}>
 {current?<div className="thread">{current.messages.map((m,i)=><article key={i}><b>{m.who}</b><p>{m.text}</p></article>)}{busy&&<p>正在等待导师回复…</p>}</div>:<div className="welcome"><h1>{meet?t('每个观点，都值得推敲。','Every idea deserves a second perspective.'):t('今天，想学点什么？','What would you like to learn?')}</h1><p>{meet?'三席依次立论、质疑与总结，可为每席选择不同模型。每轮发送 3 次请求。':t('从好奇出发，走向理解。','Follow your curiosity. Build your understanding.')}</p></div>}
 {meet&&<div className="seats">{['主讲','审查','主持'].map((name,i)=><label key={name}>{name}<select aria-label={t('会议老师 ','Meeting teacher ')+(i+1)} value={meetingTeachers[i]||teachers[i]?.id||teachers[0]?.id||''} onChange={e=>MT(prev=>prev.map((v,j)=>i===j?e.target.value:v))}>{teachers.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select>{api.length?select(i):<button onClick={()=>settings()}>选择模型 ＋</button>}</label>)}<button title="外部会议" onClick={()=>settings(2)}><Video/></button></div>}
 <div className="compose">
 {file&&<button onClick={()=>W(null)}>{file.name} ×</button>}
 <textarea aria-label="提问" ref={input} value={draft} placeholder={meet?'输入本轮讨论的议题…':t('向老师提问，或开始一个新想法…','Ask a tutor, or start with an idea…')} onChange={e=>F(e.target.value)} onKeyDown={e=>{if(prefs().enter==='send'&&e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
 <div className="row"><button title={t('添加资料与工具','Add files and tools')} className="clip" onClick={()=>Q('添加材料')}><Plus/></button>
 <button aria-label={attach?'移除课程计划':'附上课程计划'} className={'context '+(attach?'chosen':'')} title="附上已保存的课程目标、来源和章节状态" onClick={()=>{if(!read('moses-curriculum-v2',null))go('plan');else J(!attach)}}><BookOpen/>{attach?'已附计划':'课程计划'}</button>
 {!meet&&<div className="choose"><select aria-label="导师角色" value={role} onChange={e=>L(e.target.value)}>{teachers.map(t=><option key={t.id} value={t.name}>{t.name}</option>)}</select>{api.length>0&&select(0)}</div>}
 <button className="send" title={busy?'停止':'发送'} disabled={!busy&&!draft.trim()} onClick={()=>busy?ctl.current.abort():send()}>{busy?<Square/>:<ArrowUp/>}</button></div></div>
 {error&&<p className="error">{error}</p>}
 {!current&&!meet&&<div className="chips">{[['plan',BookOpen,read('moses-curriculum-v2',null)?.units?.length?'继续学习':'导入教材'],['meet',UsersRound,'发起圆桌'],['projects',Library,t('建立学习项目','Create a project')]].map(([k,I,n])=><button key={k} onClick={()=>go(k)}><I/>{n}</button>)}</div>}
 </div>}</div>
 {chat&&!current&&<div className="bottom"><span>{t('AI 的回答可能不准确。重要内容请核对来源。','AI can make mistakes. Check sources for important information.')}</span></div>}</main>
 {modal==='学院设置'&&<div className="settings-overlay" onClick={()=>Q('')}><div onClick={e=>e.stopPropagation()}><SettingsPanel {...{lang,setLang,teachers,setTeachers}} close={()=>Q('')} onConnections={()=>{Q('');go('customize')}} onClear={()=>{save('moses-threads',[]);H([]);A('')}}/></div></div>}
 {modal&&modal!=='学院设置'&&<div className="overlay"  onClick={()=>Q('')}><div role="dialog" aria-label={modal} className="paper" onClick={e=>e.stopPropagation()}><div className="line"><h2>{modal}</h2><button onClick={()=>Q('')}><X/></button></div>
 {modal==='搜索记录'?<><input autoFocus value={query} placeholder="搜索对话标题" onChange={e=>U(e.target.value)}/>{rows.length?historyList(rows):<p>暂无匹配记录</p>}</>:<>
 <label>随问题发送文字材料（TXT / MD，最多 20 KB）<input type="file" accept=".txt,.md" onChange={async e=>{const f=e.target.files[0];if(!f)return;if(f.size>20000)return alert('请选取 20 KB 以内的摘录');W({name:f.name,text:await f.text()});Q('')}}/></label>
 <button className="navItem" onClick={()=>go('customize')}><Blocks/>{t('连接工具与 GitHub','Connect tools and GitHub')}</button>
 <button className="navItem" onClick={()=>go('plan')}><Library/>导入完整教材与目录</button><button className="navItem" onClick={()=>settings(1)}><Blocks/>使用 MCP 工具</button>{links.map(l=><a key={l.id} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</>}
 </div></div>}</div>
}
createRoot(document.querySelector('#app')).render(<App/>)