# Moses Academy 学习空间

公开入口 [学习空间](https://moses-academy-web.pages.dev/) · [课程](https://moses-academy-web.pages.dev/#plan) · [圆桌](https://moses-academy-web.pages.dev/#meet) · [连接中心](https://moses-academy-web.pages.dev/#link)

- 右上角连接模型。OpenAI Responses、Chat Completions、Anthropic、Gemini、Dify Chatflow 与 Ollama 由浏览器直连，填写服务根地址（含版本路径）或完整端点。服务必须允许当前来源的跨域请求。Dify 使用不要求额外输入的聊天应用，根地址包含 /v1。测试会发起一次模型请求，可能产生费用。
- 圆桌每轮依次发出三次请求。可重复使用同一模型。每席会看到近期对话、附件和前面席位的发言。选择附上课程计划后还会共享目标、来源、章节和状态。停止会取消浏览器等待，服务端可能继续计费。
- 连接中心可连接 Streamable HTTP MCP 服务。支持可选 Bearer 凭据、首批工具列表、手动填写 JSON 参数和确认调用。跨域服务需允许请求头并暴露 Mcp-Session-Id。仅连接可信服务，发送工具结果前先检查内容。
- 软件和外部会议通过链接在新窗口打开。链接保存在当前浏览器，请勿保存含长期凭据的链接。模型和 MCP 密钥只留在本页内存中。最近 35 个对话及发出的文字附件保存在浏览器，可从个人设置清除对话。课程可单独备份。
- 仅个人电脑可运行 python server.py 后访问 http://127.0.0.1:8766/ 使用已登录的 Codex CLI。请勿转发此端口。公开页面与 Docker 不包含本机执行通道。

## 构建与验证

预构建资源已随源码提交。需要修改 React 界面时在 ui 目录运行 npm install 和 npm run build，然后从仓库根目录执行 node cloudflare/build.mjs。node ui/check.mjs 使用模拟响应测试协议，不消耗模型额度。Liquid Glass 原组件来自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)，保留上游许可与依赖声明。

## 课程工作台

运行 python public_server.py 后打开 http://127.0.0.1:8770/learn.html。

当前支持目标与基础证据记录、TXT/Markdown 资料导入、章节计划草案、单元证据和复习日期、五个旧计划版本、JSON 备份恢复及导师简报。

AI 自动诊断、教材语义分析、PDF/OCR、多导师在线共享和账号同步尚未接入。计划生成目前按用户核对的目录顺序执行，掌握状态由学习者记录。

旧样例课已从本版本移除。可在 Git 标签 before-curriculum-rebuild-a8a0451 查看旧源码。旧浏览器进度键不再被当前版本读取，旧学习数据库未删除。

Cloudflare 部署使用 cloudflare/wrangler.jsonc。部署状态以平台实测为准。
