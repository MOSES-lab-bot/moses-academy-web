const lessons = [
  {id:"math", title:"数学基础与函数", group:"基础", time:45,
   goal:"理解函数、比例和图像，为模型输入输出打基础。",
   task:"设 f(x)=2x+3，计算 f(4)，画出 x=0 和 x=2 的点。用自己的话解释斜率。",
   review:"f(4)=11，两个点是 (0,3)、(2,7)。斜率 2 表示 x 每增加 1，结果增加 2。"},
  {id:"vectors", title:"向量与相似度", group:"基础", time:60,
   goal:"理解向量长度与方向，审查语义检索的排序。",
   task:"q=(1,1)，A=(2,2)，B=(6,0)。分别算点积与余弦相似度。两种排名为什么不同？",
   review:"点积为 4、6。余弦为 1、约 0.707。点积受长度影响，余弦比较方向。"},
  {id:"english", title:"读懂 AI 技术英语", group:"基础", time:40,
   goal:"读懂技术文档中的输入、输出与限制。英语考试可作为阶段测量。",
   task:"读这句原创例句：The model returns a ranked list of documents. 用中文解释，再用英文写一句说明检索失败的原因。",
   review:"模型返回排序后的文档列表。可写 The search failed because the index was empty. 检查因果与时态。"},
  {id:"python", title:"Python 数据与验证", group:"工程", time:60,
   goal:"用代码验证数学结论，养成可复现习惯。",
   task:"用 Python 写 dot(a,b)，计算 (1,1) 与 (2,2) 的点积。再测试空列表和长度不同的输入，说明处理方式。",
   review:"正常结果为 4。空向量和维度不一致需要明确约定，维度不一致可抛出 ValueError。"},
  {id:"probability", title:"概率与模型评估", group:"工程", time:60,
   goal:"理解错误率和指标，避免被单个准确率误导。",
   task:"100 个案例里实际正例 10 个，模型全预测为负。计算准确率和召回率，解释产品风险。",
   review:"准确率 90%，召回率 0%。模型漏掉全部正例。指标选择取决于错误成本。"},
  {id:"rag", title:"搭建检索问答实验", group:"工程", time:90,
   goal:"把文档切分、检索、回答和证据核验连接起来。",
   task:"准备三段自己写的产品说明，设计两个可回答问题和一个不可回答问题。记录检索结果，核对回答是否引用正确段落。",
   review:"每个可回答问题应找到支持段落。不可回答问题应说明资料不足。比较不同切分方式的结果。"},
  {id:"finance", title:"AI 产品成本与商业判断", group:"商业", time:60,
   goal:"将技术指标连接到成本、收入和经营判断。",
   task:"虚构产品收入从 100 增至 120，费用从 80 增至 105。计算两期利润率，并写出一个需要继续调查的问题。",
   review:"利润率从 20% 降至 12.5%，下降 7.5 个百分点。可调查推理成本或获客费用变化。"},
  {id:"project", title:"验证一个 AI 产品想法", group:"商业", time:90,
   goal:"形成可检验的产品假设与实验计划。",
   task:"选择一个真实学习问题，写下目标用户、现有解决方式、成功指标和一周内可完成的实验。说明什么结果会让你放弃假设。",
   review:"检查目标用户是否具体、指标是否可测、实验是否有对照或基线，并保留失败条件。"}
];

const key = "moses-learning-v1";
const empty = () => ({version:1, minutes:60, records:{}});
let state = empty();
function validate(data) {
  if (!data || data.version !== 1 || typeof data.records !== "object" || !data.records) throw Error("文件格式不正确");
  const clean = empty();
  if ([30,60,90,120].includes(Number(data.minutes))) clean.minutes = Number(data.minutes);
  for (const lesson of lessons) {
    const r = data.records[lesson.id];
    if (r && ["未开始","学习中","需复习","已掌握"].includes(r.status)) {
      clean.records[lesson.id] = {status:r.status, note:String(r.note || "").slice(0,10000), updated:String(r.updated || "")};
    }
  }
  return clean;
}
try { const stored = localStorage.getItem(key); if (stored) state = validate(JSON.parse(stored)); } catch {}
const el = id => document.getElementById(id);
function persist() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { el("next").textContent = "浏览器无法保存记录，请立即导出进度。"; return; }
  summary();
}
function summary() {
  const done = lessons.filter(l => state.records[l.id]?.status === "已掌握").length;
  el("count").textContent = done + " / " + lessons.length;
  el("bar").value = done / lessons.length * 100;
  const next = lessons.find(l => state.records[l.id]?.status !== "已掌握");
  el("next").textContent = next ? "建议下一步 · " + next.title : "路线已完成，可复查笔记并开展项目。";
}
function make(tag, text) { const e = document.createElement(tag); e.textContent = text; return e; }
function render() {
  el("courses").replaceChildren();
  for (const [index, l] of lessons.entries()) {
    const card = document.createElement("details"); card.className = "lesson";
    const record = state.records[l.id] || {status:"未开始",note:""};
    const heading = make("summary", (index+1) + ". " + l.title + " · " + record.status);
    card.append(heading, make("p", l.group + " · 建议 " + l.time + " 分钟"), make("p", l.goal), make("p", "练习 · " + l.task));
    const answer = document.createElement("details"); answer.append(make("summary","查看参考与自查要点"), make("p",l.review));
    answer.className = "answer"; card.append(answer);
    const statusLabel = make("label","掌握情况 ");
    const select = document.createElement("select");
    for (const s of ["未开始","学习中","需复习","已掌握"]) {
      const option = make("option",s); option.value = s; select.append(option);
    }
    select.value = record.status; statusLabel.append(select);
    const noteLabel = make("label","练习结果与疑问");
    const note = document.createElement("textarea"); note.value = record.note; note.maxLength = 10000;
    note.placeholder = "写下你的计算、代码结果或需要复习的地方"; noteLabel.append(note);
    const save = make("button","保存本节记录"); save.className = "save";
    const message = make("span",""); message.setAttribute("role","status");
    save.onclick = () => {
      if (select.value === "已掌握" && !note.value.trim()) {
        message.textContent = " 请先记录练习结果。"; return;
      }
      state.records[l.id] = {status:select.value,note:note.value,updated:new Date().toISOString()};
      persist(); heading.textContent = (index+1) + ". " + l.title + " · " + select.value;
      message.textContent = " 已记录";
    };
    card.append(statusLabel,noteLabel,save,message); el("courses").append(card);
  }
  el("minutes").value = String(state.minutes); summary();
}
el("minutes").onchange = () => { state.minutes = Number(el("minutes").value); persist(); };
el("export").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"}));
  const a = document.createElement("a"); a.href = url; a.download = "academy-progress.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
el("import").onchange = async event => {
  const file = event.target.files[0]; if (!file) return;
  try {
    if (file.size > 1000000) throw Error();
    const restored = validate(JSON.parse(await file.text()));
    if (confirm("用此文件替换当前浏览器的学习记录？")) { state = restored; persist(); render(); }
  } catch { el("next").textContent = "无法恢复，请选择有效的学院进度 JSON 文件。"; }
  event.target.value = "";
};
render();
