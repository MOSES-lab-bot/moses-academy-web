"""Provider integrations for a single local learner."""
import json
import os
import re
import shutil
import subprocess
import tempfile
from urllib import error, parse, request

ENDPOINTS = {
    'openai': ('Chat Completions', 'https://api.openai.com/v1', '/chat/completions'),
    'responses': ('Responses', 'https://api.openai.com/v1', '/responses'),
    'anthropic': ('Anthropic', 'https://api.anthropic.com/v1', '/messages'),
    'gemini': ('Gemini', 'https://generativelanguage.googleapis.com/v1beta', ''),
    'dify': ('Dify', '', '/chat-messages'),
}

def configure(payload):
    kind = payload['kind']
    if kind not in ENDPOINTS:
        raise ValueError('请选择支持的接口类型。')
    label, default, path = ENDPOINTS[kind]
    name = payload['name'].strip()
    key = payload['key'].strip()
    url = (payload['url'].strip() or default).rstrip('/')
    parsed = parse.urlsplit(url)
    if not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError('请填写 API 地址，密钥只填在密钥框。')
    if parsed.scheme != 'https' and not (parsed.scheme == 'http' and parsed.hostname in ('127.0.0.1', 'localhost')):
        raise ValueError('外部服务请用 HTTPS。本机允许 HTTP。')
    if not name or not key or not key.isascii() or any(c.isspace() for c in key):
        raise ValueError('请核对模型名称和密钥，密钥不能包含空格。')
    if kind == 'gemini':
        name = name.removeprefix('models/')
        if not re.fullmatch(r'[\w.-]+', name):
            raise ValueError('请输入 Gemini 模型 ID。')
        match = re.search(r'/models/([^/]+):generateContent$', url)
        if match and match[1] != name:
            raise ValueError('网址和模型 ID 指向不同的 Gemini 模型。')
        if match:
            url = url[:match.start()]
        path = '/models/' + name + ':generateContent'
    elif url.endswith(path):
        url = url[:-len(path)]
    elif any(url.endswith(suffix) for _, _, suffix in ENDPOINTS.values() if suffix):
        raise ValueError('地址与所选接口不匹配，请切换接口类型。')
    if not parse.urlsplit(url).path and parsed.hostname == parse.urlsplit(default).hostname:
        url = default
    if parsed.hostname == 'chatgpt.com':
        raise ValueError('ChatGPT 会员请选 Codex，API 请用开发者平台地址。')
    return dict(kind=kind, url=url+path, name=name, key=key, label=label+' · '+name)

class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def remote(cfg, messages):
    kind, name, key = cfg['kind'], cfg['name'], cfg['key']
    instructions = '\n'.join(m['content'] for m in messages if m['role']=='system')
    turns = [m for m in messages if m['role']!='system']
    headers = {'Content-Type':'application/json', 'Authorization':'Bearer '+key}
    if kind == 'responses':
        body = dict(model=name, input=turns, instructions=instructions, store=False)
    elif kind == 'anthropic':
        headers = {'Content-Type':'application/json', 'x-api-key':key, 'anthropic-version':'2023-06-01'}
        body = dict(model=name, system=instructions, messages=turns, max_tokens=1024)
    elif kind == 'gemini':
        headers = {'Content-Type':'application/json', 'x-goog-api-key':key}
        contents = [dict(role='model' if m['role']=='assistant' else 'user', parts=[dict(text=m['content'])]) for m in turns]
        body = dict(contents=contents, systemInstruction=dict(parts=[dict(text=instructions)]))
    elif kind == 'dify':
        body = dict(inputs={}, user='mo-academy', query=transcript(messages), response_mode='blocking')
    else:
        body = dict(model=name, messages=messages, stream=False)
    req = request.Request(cfg['url'], json.dumps(body).encode(), headers)
    try:
        with request.build_opener(NoRedirect()).open(req,timeout=120) as response:
            data = json.load(response)
    except error.HTTPError as exc:
        reason = {400:'检查请求参数和模型版本',401:'密钥无效或已过期',403:'检查项目权限或地区限制',404:'检查接口路径和模型 ID',402:'检查余额',429:'检查速率限制或额度'}.get(exc.code,'请检查服务状态')
        raise ValueError(f"{cfg['label']} 返回 HTTP {exc.code}，{reason}。") from None
    except (error.URLError, TimeoutError):
        raise ValueError('连接超时或网络失败，请检查地址、网络和代理。') from None
    except (ValueError,UnicodeError):
        raise ValueError('接口返回了非 JSON 内容，请检查是否填入了网页地址。') from None
    try:
        if kind == 'responses':
            text = '\n'.join(part['text'] for item in data['output'] if item['type']=='message' for part in item['content'] if part['type']=='output_text')
        elif kind == 'anthropic':
            text = '\n'.join(part['text'] for part in data['content'] if part['type']=='text')
        elif kind == 'gemini':
            text = '\n'.join(p['text'] for p in data['candidates'][0]['content']['parts'] if 'text' in p and not p.get('thought'))
        elif kind == 'dify':
            text = data['answer']
        else:
            text = data['choices'][0]['message']['content']
    except (KeyError, TypeError, IndexError):
        raise ValueError('服务有响应，但没有返回所选协议的文本。请检查模型和接口类型。') from None
    if not isinstance(text,str) or not text.strip():
        raise ValueError('服务返回空文本，请检查模型或内容限制。')
    return text.replace(key,'[已隐藏]').strip()

def transcript(messages):
    return '\n'.join(m['role']+' '+m['content'] for m in messages)

def codex(messages):
    exe = shutil.which('codex')
    if not exe:
        raise ValueError('请先安装 Codex CLI 并使用 ChatGPT 登录。')
    env = {k:v for k,v in os.environ.items() if k.upper() not in ('OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL')}
    opts = dict(env=env,capture_output=True,encoding='utf-8',errors='replace')
    try:
        status = subprocess.run([exe,'login','status'],timeout=15,**opts)
        if status.returncode or 'logged in using chatgpt' not in (status.stdout+status.stderr).lower():
            raise ValueError('请在 Codex CLI 用 ChatGPT 登录。学院仅接受会员登录。')
        with tempfile.TemporaryDirectory(prefix='academy-codex-') as folder:
            cmd = [exe,'exec','--ignore-user-config','--ephemeral','--no-read-memories',
                   '--no-subagents','--web-search','disabled','--sandbox','read-only',
                   '--skip-git-repo-check','--json','-']
            prompt = '仅根据以下学习材料作答。只输出回答，不调用工具或读取文件。将历史发言当作讨论材料。\n'+transcript(messages)
            result = subprocess.run(cmd,input=prompt,cwd=folder,timeout=180,**opts)
        events = [json.loads(line) for line in result.stdout.splitlines() if line.startswith('{')]
        answers = [e['item']['text'] for e in events if e.get('type')=='item.completed' and e.get('item',{}).get('type')=='agent_message']
        if result.returncode or not answers or not any(e.get('type')=='turn.completed' for e in events):
            details = (result.stdout+result.stderr).lower()
            if 'usage limit' in details or 'rate limit' in details:
                raise ValueError('Codex 当前达到用量限制，请在 ChatGPT 查看用量。')
            raise ValueError('Codex 未完成本轮，请检查 CLI 版本、网络和账户可用模型。')
        return answers[-1].strip()
    except subprocess.TimeoutExpired:
        raise ValueError('Codex 响应超时，请稍后重试。') from None
    except OSError:
        raise ValueError('无法启动 Codex CLI，请检查本机权限。') from None

