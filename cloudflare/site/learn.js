;(()=>{
const KEY='moses-curriculum-v2';
const $=id=>document.getElementById(id);
const blank=()=>({version:2,revision:0,profile:{goal:'',subject:'',baseline:'',minutes:60,source:'',material:'',chapters:''},units:[],history:[]});
let state=blank();
function validate(x){
 if(!x||x.version!==2||!x.profile||!Array.isArray(x.units)||!Array.isArray(x.history)||x.units.length>100||x.history.length>5)throw Error('档案格式不正确');
 const result=blank(); result.revision=Number.isInteger(x.revision)?x.revision:0;
 for(const k of Object.keys(result.profile))result.profile[k]=k==='minutes'?Math.min(720,Math.max(10,Number(x.profile[k])||60)):String(x.profile[k]||'').slice(0,2000000);
 result.units=x.units.map(u=>{if(!u||typeof u.title!=='string'||!['未开始','学习中','需复习','已掌握'].includes(u.status))throw Error('单元格式不正确');return {title:u.title.slice(0,500),status:u.status,evidence:String(u.evidence||'').slice(0,10000),review:String(u.review||'').slice(0,20),updated:String(u.updated||'').slice(0,40)}});
 result.history=x.history.map(h=>({revision:Number(h.revision)||0,profile:h.profile,units:h.units}));return result;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{$('notice').textContent='浏览器空间不足，尚未保存。请导出档案备份。';return false}}
try{const raw=localStorage.getItem(KEY);if(raw)state=validate(JSON.parse(raw))}catch{$('notice').textContent='旧档案无法读取，请从备份恢复。'}
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function summary(){
 $('progress').hidden=!state.units.length;
 if(state.units.length)$('planner').querySelector('h1').after($('progress'));
 const n=state.units.filter(u=>u.status==='已掌握').length;$('count').textContent=n+' / '+state.units.length;$('bar').value=state.units.length?n/state.units.length*100:0;const due=state.units.find(u=>u.review&&u.review<=new Date().toLocaleDateString('en-CA'));const next=state.units.find(u=>u.status!=='已掌握');$('next').textContent=due?'待复习 · '+due.title:next?'下一步 · '+next.title:state.units.length?'当前计划已完成，请安排迁移练习与复查。':'尚未建立课程，请先填写目标和教材。'}
function render(){
 for(const k of Object.keys(state.profile))$(k).value=state.profile[k];
 $('courses').replaceChildren();state.units.forEach((u,i)=>{
 const card=node('details','');card.className='lesson';const heading=node('summary',(i+1)+'. '+u.title+' · '+u.status);card.append(heading,node('p','本单元目标、先修要求与评估标准请结合教材核对。建议先解释概念，再独立完成一道题或一个实验，最后尝试新情境。'));
 const status=node('select','');status.setAttribute('aria-label','掌握情况');for(const s of ['未开始','学习中','需复习','已掌握']){const o=node('option',s);o.value=s;status.append(o)}status.value=u.status;
 const evidence=node('textarea','');evidence.value=u.evidence;evidence.maxLength=10000;const label=node('label','练习证据、疑问与下一步');label.append(evidence);
 const date=node('input','');date.type='date';date.value=u.review;const dl=node('label','下次复习日期');dl.append(date);
 const button=node('button','保存单元记录'),message=node('p','');message.setAttribute('role','status');button.onclick=()=>{if(status.value==='已掌握'&&!evidence.value.trim()){message.textContent='请记录独立练习结果后再标记掌握。';return}Object.assign(u,{status:status.value,evidence:evidence.value,review:date.value,updated:new Date().toISOString()});if(save()){heading.textContent=(i+1)+'. '+u.title+' · '+u.status;message.textContent='记录已保存';summary()}};
 card.append(status,label,dl,button,message);$('courses').append(card);
 });summary();
}
$('setup').onsubmit=e=>{e.preventDefault();const titles=$('chapters').value.split(/\r?\n/).map(t=>t.trim()).filter(Boolean);if(!titles.length||titles.length>100||new Set(titles).size!==titles.length){$('notice').textContent='请填写 1 至 100 个互不重复的章节标题。';return}
 if(state.revision)state.history=[{revision:state.revision,profile:{...state.profile},units:structuredClone(state.units)},...state.history].slice(0,5);
 const previous=new Map(state.units.map(u=>[u.title,u]));for(const k of Object.keys(state.profile))state.profile[k]=k==='minutes'?Number($(k).value):$(k).value;
 state.units=titles.map(title=>previous.get(title)||{title,status:'未开始',evidence:'',review:'',updated:''});state.revision++;
 if(save()){$('notice').textContent='计划第 '+state.revision+' 版已保存。相同标题的记录已保留，最近五个旧计划随档案导出。';render()}};
$('book').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(!/\.(txt|md)$/i.test(f.name)||f.size>2000000)throw Error('请选取不超过 2 MB 的文本或 Markdown 文件');$('material').value=await f.text();$('file-status').textContent='已读取 '+f.name+'，请核对目录后保存。'}catch(error){$('file-status').textContent=error.message}};
$('extract').onclick=()=>{const lines=$('material').value.split(/\r?\n/).filter(t=>/^\s*(#{1,6}\s+|第[一二三四五六七八九十百零0-9]+[章节])/u.test(t)).map(t=>t.replace(/^\s*#+\s*/, '').trim());if(lines.length)$('chapters').value=[...new Set(lines)].slice(0,100).join('\n');$('file-status').textContent=lines.length?'标题已提取，请核对顺序和覆盖范围。':'未识别章节标题，请手动填写目录。'};
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=node('a','');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('export').onclick=()=>download('academy-curriculum.json',JSON.stringify(state,null,2),'application/json');
$('import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>15000000)throw Error('文件过大');const imported=validate(JSON.parse(await f.text()));if(confirm('恢复将替换本机当前档案，请先导出已有记录。继续？')){state=imported;if(save()){render();$('backup-status').textContent='档案已恢复'}}}catch(error){$('backup-status').textContent='恢复失败 · '+error.message}e.target.value=''};
$('brief').onclick=()=>download('academy-tutor-brief.txt','学院共享计划 第 '+state.revision+' 版\n目标 '+state.profile.goal+'\n学科 '+state.profile.subject+'\n基础证据 '+state.profile.baseline+'\n教材 '+state.profile.source+'\n每天 '+state.profile.minutes+' 分钟\n请依据教材核对先修知识，先诊断再教学，结合练习证据提出调整，勿自行宣称已掌握。\n'+state.units.map((u,i)=>(i+1)+'. '+u.title+' '+u.status+'\n证据 '+u.evidence+'\n复习 '+u.review).join('\n'),'text/plain');
render();

})();
