import { mkdir, copyFile, readFile, writeFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
let source = path.resolve(root, "../MosesAcademy");
try { await access(path.join(source, "public.html")); }
catch { source = path.resolve(root, ".."); }
const site = path.join(root, "site");
await mkdir(site, { recursive: true });
let html = await readFile(path.join(source, "public.html"), "utf8");
html = html.replace("服务器每 10 分钟检查来源，同一分钟内刷新复用缓存。", "检查更新会读取来源，结果最多缓存 10 分钟。");
await writeFile(path.join(site, "index.html"), html);
for (const file of ["public.css", "public.js"]) {
  await copyFile(path.join(source, file), path.join(site, file));
}
await copyFile(path.join(source, "lessons", "第一课_向量检索实验手册.pdf"), path.join(site, "lesson.pdf"));
