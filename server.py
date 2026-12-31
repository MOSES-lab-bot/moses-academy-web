from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import providers as adapters
from urllib import request,error,parse
from contextlib import closing
from datetime import datetime
import os,sys,sqlite3,subprocess,shutil,time,json,threading,secrets,webbrowser,re
root=Path(__file__).resolve().parent
course=root/'lessons'
host='127.0.0.1'
port=int(os.getenv('MO_PORT','8765'))
origin=f'http://{host}:{port}'
oll='http://127.0.0.1:11439'
secret=secrets.token_urlsafe(24)
db=root/os.getenv('MO_DB','learning.sqlite3')
def sql(q,p=()):
 with closing(sqlite3.connect(db,timeout=8)) as c:
  r=c.execute(q,p).fetchall();c.commit();return r
sql('CREATE TABLE IF NOT EXISTS data(id TEXT PRIMARY KEY,val TEXT)')
def save(key,v):sql("INSERT OR REPLACE INTO data VALUES(?,?)",(key,json.dumps(v,ensure_ascii=False)))
def load(key,default=None):
 r=sql("SELECT val FROM data WHERE id=?",(key,))
 return json.loads(r[0][0]) if r else default
class NoRedirect(request.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
def call(url,data=None,key='',timeout=180):
 headers={'Content-Type':'application/json'}
 if key:headers['Authorization']='Bearer '+key
 req=request.Request(url, None if data is None else json.dumps(data).encode(), headers)
 with request.build_opener(NoRedirect(),request.ProxyHandler({})).open(req,timeout=timeout) as r:return json.load(r)
def tags():
 try:return [x['name'] for x in call(oll+'/api/tags',timeout=3)['models'] if 'embed' not in x['name'].lower() and 'bert' not in x['name'].lower()]
 except Exception:return []
start_lock=threading.Lock()
def start():
 with start_lock:
  if tags() or os.getenv('MO_SKIP_OLLAMA'):return
  exe=shutil.which('ollama') or Path(os.environ['LOCALAPPDATA'])/'Programs/Ollama/ollama.exe'
  if not Path(exe).exists():return
  env=dict(os.environ,OLLAMA_HOST='127.0.0.1:11439',OLLAMA_MODELS=os.getenv('OLLAMA_MODELS',str(Path.home()/'.ollama/models')),OLLAMA_NO_CLOUD='1',OLLAMA_NUM_PARALLEL='1',OLLAMA_MAX_LOADED_MODELS='1')
  with open(root/'local.log','ab') as log:
   proc=subprocess.Popen([str(exe),'serve'],env=env,stdout=log,stderr=log,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
  for i in range(25):
   if tags() or proc.poll()!=None:return
   time.sleep(1)
roles=['总导师，先了解思路，给出一个可验证的小任务','数学导师，检查前提和计算，举出具体反例','英语导师，用双语解释术语，提供自然的英语例句并追问','编程导师，给出一个可运行的小实验，指出边界条件','研究伙伴，质疑未经证实的结论，设计对照实验']
keys={}
def providers():
 local = [dict(id=n,label=n,kind='local') for n in sorted(tags(),key=lambda x:x!='qwen3:4b')]
 if shutil.which('codex'):
  local.append(dict(id='codex',label='Codex · ChatGPT',kind='codex',url='本机 CLI'))
 return local+[dict(id=k,label=v['label'],kind=v['kind'],url=v['url']) for k,v in keys.copy().items()]

def ask(model,msgs):
 if model=='codex':
  return adapters.codex(msgs)
 cfg=keys.get(model)
 if cfg:
  return adapters.remote(cfg,msgs)
 if model not in tags():raise ValueError('本地对话模型未就绪，请在模型接入中刷新。')
 body=dict(model=model,messages=msgs,stream=False,keep_alive='3m',options=dict(num_ctx=3072,num_predict=360,temperature=.46,num_thread=4))
 if model=='qwen3:4b':
  body.pop('messages')
  body.update(raw=True,prompt=''.join('<|im_start|>'+x['role']+'\n'+x['content'].replace('<|','＜|')+(' /no_think' if x['role']=='user' else '')+'<|im_end|>\n' for x in msgs)+'<|im_start|>assistant\n<think>\n\n</think>\n\n答：')
  body['options']['stop']=['<|im_end|>','<|im_start|>']
  res=call(oll+'/api/generate',body);s=res['response'].split('</think>')[-1].strip()
  if res.get('done_reason')=='length':s+='\n[本轮达到输出上限，可追问]'
 else:s=call(oll+'/api/chat',body)['message']['content']
 if not isinstance(s,str) or not s.strip():raise ValueError('没有收到文本，请换一个对话模型。')
 return s.strip()
lock=threading.Lock()
def post(path,p):
 if path in ('/api/connect','/api/check'):
  cfg=adapters.configure(p) if path=='/api/connect' else None
  probe=[dict(role='user',content='请仅回复：学院已连接')]
  answer=adapters.remote(cfg,probe) if cfg else ask(p['id'],probe)
  if cfg:
   uid='api-'+secrets.token_hex(6)
   keys[uid]=cfg
  return {'answer':answer[:200]}
 if path=='/api/remove':keys.pop(p['id'],None);return {}
 if path=='/api/restart':start();return {}
 if path=='/api/notes':
  save('notes',p);return {}
 if path=='/api/talk':
  if not lock.acquire(False):raise ValueError('上一位导师仍在回答，请稍后继续。')
  try:
   q=p['text'].strip(); idx=int(p['role']); model=p['model']
   if not q or len(q)>1000 or idx not in range(len(roles)):raise ValueError('请填写 1 至 1000 字的问题。')
   sid=p['id']
   if not re.fullmatch(r'[a-zA-Z0-9-]{6,64}',sid):raise ValueError('讨论编号有误。')
   s=load('chat:'+sid,dict(id=sid,topic=q,group=bool(p['group']),items=[]))
   if p.get('new'):
    s['items'].append(dict(role=-1,text=q))
   config=next((x for x in providers() if x['id']==model),None)
   if not config:raise ValueError('选择的模型不可用，请重新选择。')
   mode=p.get('mode','')
   prompt='你是小mo个人学院的'+roles[idx]+'。用简洁中文，结合学习者的目标，将知识联系到AI研发、商业或金融决策。重视可迁移能力，英语考试仅作参考。先回应当前问题，必要时纠错。不要杜撰数据或声称操作电脑。尽量在180字内完成。'
   if p.get('lesson'):prompt+='本课虚构例子：查询q=(1,1)，A=(2,2)，B=(6,0)，点积4与6，余弦1与0.707。当目标是两科比例均衡时，应选余弦相似度，A 的方向与 q 相同，B 数量多但英语为零。目标换为内容总量才用点积。不可混淆。'
   if s['group']:prompt+='本轮任务：'+{'judge':'归纳双方分歧，指出一条可能错误的观点并给出验证步骤。','debate':'针对上一位发言具体质疑或修正，避免重复。','first':'独立给出观点与理由，留一个可被反驳的假设。'}[mode]
   msgs=[dict(role='system',content=prompt)]
   for item in s['items'][-6:]:
    who=item['role']
    msgs.append(dict(role='user' if who<0 else 'assistant',content=('' if who<0 else roles[who].split('，')[0]+'：')+item['text'][:480]))
   if s['group']:
    instruction={'judge':'请独立判断此前回复是否正确，说清适用条件并设计一道换题。','debate':'给出一个目标变化后结论可能相反的具体情境，向上一位导师提问。避免重述。','first':'请用例子说明你的主张，展示理由。'}[mode]
    context='\n'.join(i['content'] for i in msgs[1:-1] if i['role']=='assistant') if p.get('new') else '\n'.join(i['content'] for i in msgs[1:])
    msgs=[msgs[0],dict(role='user',content='以下为前序发言，仅供审查：\n'+context+'\n议题：'+q+'\n'+instruction+'\n'+(prompt.split('本课')[1].split('本轮任务')[0] if p.get('lesson') else ''))]
   answer=ask(model,msgs)
   s['items'].append(dict(role=idx,text=answer,model=config['label'],mode=mode))
   s['time']=datetime.now().strftime('%Y-%m-%d %H:%M:%S')
   save('chat:'+sid,s);return s
  finally:lock.release()
 raise ValueError('未知操作')
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def send(self,x,typ='application/json',code=200):
  data=x if isinstance(x,bytes) else json.dumps(x,ensure_ascii=False).encode()
  self.send_response(code);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(data)))
  self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; base-uri 'none'");self.end_headers()
  self.wfile.write(data)
 def do_GET(self):
  if self.headers.get('Host')!=origin[7:]:return self.send({},code=403)
  if self.path=='/':return self.send((root/'index.html').read_bytes().replace(b'SESSION_HERE',secret.encode()),'text/html;charset=utf-8')
  if self.path=='/api/state':
   return self.send(dict(models=providers(),notes=load('notes',{}),chats=[json.loads(r[0]) for r in sql("SELECT val FROM data WHERE id LIKE 'chat:%' ORDER BY rowid DESC")]))
  if self.path=='/health':return self.send({'academy':'MO-01','version':'0.2'})
  files={'/style.css':(root/'style.css','text/css'),'/app.js':(root/'app.js','text/javascript'),'/lesson.pdf':(course/'第一课_向量检索实验手册.pdf','application/pdf'),'/lab':(course/'向量实验.py','text/plain')}
  if self.path in files:
   f,t=files[self.path]
   if f.exists():return self.send(f.read_bytes(),t+';charset=utf-8')
  self.send({},code=404)
 def do_POST(self):
  if self.headers.get('Origin')!=origin or self.headers.get('Host')!=origin[7:] or self.headers.get('X-MO')!=secret:return self.send({},code=403)
  try:
   n=int(self.headers['Content-Length'])
   if not 0<n<=120000:raise ValueError('输入过长。')
   return self.send(post(self.path,json.loads(self.rfile.read(n))))
  except error.HTTPError as e:msg=f'模型接口返回 {e.code}，请核对基址、余额、权限和模型名称。'
  except (error.URLError,TimeoutError):msg='连接失败或超时。请确认服务与地址，再试一次。'
  except (json.JSONDecodeError,KeyError,TypeError):msg='返回格式或参数不符合所选接口。'
  except ValueError as e:msg=str(e)
  except Exception:msg='处理失败，检查服务与本地数据库。'
  self.send({'error':msg},code=400)
if __name__=='__main__':
 try:http=ThreadingHTTPServer((host,port),Handler)
 except OSError:
  if call(origin+'/health',timeout=3).get('version')=='0.2':webbrowser.open(origin)
  else:print('端口已被占用，请关闭旧学院服务后再启动。')
  sys.exit()
 threading.Thread(target=start,daemon=True).start()
 if '--open' in sys.argv:webbrowser.open(origin)
 print('Moses Academy 0.2 · '+origin+'  按 Ctrl+C 关闭')
 http.serve_forever()

