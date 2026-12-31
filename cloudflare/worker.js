const feeds = [
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Hugging Face", "https://huggingface.co/blog/feed.xml"]
];

function decode(value) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return code <= 0x10ffff ? String.fromCodePoint(code) : "";
    }).trim();
}

function parseFeed(xml, source) {
  const items = [];
  for (const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const field = name => decode(match[1].match(new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i"))?.[1] || "");
    const title = field("title"), url = field("link"), date = Date.parse(field("pubDate"));
    if (title && /^https:\/\//i.test(url)) items.push({
      title, url, source, kind: "official",
      published_at: Number.isFinite(date) ? new Date(date).toISOString() : null
    });
    if (items.length >= 25) break;
  }
  return items;
}

async function news(request, ctx) {
  const key = new Request(new URL("/api/news", request.url).toString());
  const cache = caches.default;
  const cached = await cache.match(key);
  if (cached) return cached;
  const results = await Promise.all(feeds.map(async ([name, url]) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw Error("HTTP " + response.status);
      const items = parseFeed(await response.text(), name);
      if (!items.length) throw Error("来源未返回可识别的条目");
      return { items, status: { name, ok: true } };
    } catch (error) {
      return { items: [], status: { name, ok: false, message: String(error.message) } };
    }
  }));
  const items = [...new Map(results.flatMap(r => r.items).map(i => [i.url, i])).values()]
    .sort((a, b) => (b.published_at || "").localeCompare(a.published_at || ""));
  const response = Response.json({
    items, sources: results.map(r => r.status), checked_at: new Date().toISOString(),
    refreshing: false, x_configured: false
  }, { headers: { "Cache-Control": "public, max-age=" + (items.length ? 600 : 30) } });
  ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === "/api/news" || path === "/api/news/refresh") {
      if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
      return news(request, ctx);
    }
    if (path.startsWith("/api/")) return new Response("Not found", { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
