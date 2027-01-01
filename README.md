# Moses Academy 课程工作台

运行 python public_server.py 后打开 http://127.0.0.1:8770/learn.html。

当前支持目标与基础证据记录、TXT/Markdown 资料导入、章节计划草案、单元证据和复习日期、五个旧计划版本、JSON 备份恢复及导师简报。

AI 自动诊断、教材语义分析、PDF/OCR、多导师在线共享和账号同步尚未接入。计划生成目前按用户核对的目录顺序执行，掌握状态由学习者记录。

旧样例课已从本版本移除。可在 Git 标签 before-curriculum-rebuild-a8a0451 查看旧源码。旧浏览器进度键不再被当前版本读取，旧学习数据库未删除。

Cloudflare 部署使用 cloudflare/wrangler.jsonc。部署状态以平台实测为准。
