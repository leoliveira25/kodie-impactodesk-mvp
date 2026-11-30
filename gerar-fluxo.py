import json
from pathlib import Path
nodes=[dict(id='impactodesk',type='tab',label='ImpactoDesk | Workflow MVP',disabled=False,info='Formulário → validação → classificação automática → SQLite → resposta. Dados fictícios.')]
z='impactodesk'
def add(id,type,name,x,y,wires=None,**extra):
    nodes.append(dict(id=id,type=type,z=z,name=name,x=x,y=y,wires=wires or [],**extra))
def http(id,name,url,method,y,to):add(id,'http in',name,140,y,[[to]],url=url,method=method,upload=False,swaggerDoc='')
def fn(id,name,code,x,y,to,outputs=1):add(id,'function',name,x,y,to,func=code,outputs=outputs,timeout=0,noerr=0,initialize='',finalize='',libs=[])
def comment(id,name,y):add(id,'comment',name,250,y,info='')
err="const r = global.get('regras').respostaErro(e); msg.statusCode=r.status; msg.payload=r.body;"
wrap=lambda code: 'try { '+code+' } catch(e) { '+err+' } return msg;'
comment('c1','1. Interface e arquivos estáticos',40)
for i,(url,key,ctype) in enumerate([('/','html','text/html'),('/app.css','css','text/css'),('/app.js','js','application/javascript')]):
    y=90+i*60;http('web'+key,'GET '+url,url,'get',y,'asset'+key);fn('asset'+key,'Entregar '+key,"msg.payload=global.get('arquivos')."+key+"; msg.headers={'Content-Type':'"+ctype+"; charset=utf-8'}; return msg;",410,y,[['response']])
comment('c2','2. Cadastro e automação: validação, classificação, persistência',280)
http('create','POST /api/chamados','/api/chamados','post',340,'validate')
fn('validate','Validar formulário',"try { msg.dados=global.get('regras').validarCadastro(msg.payload); return [msg,null]; } catch(e) { "+err+" return [null,msg]; }",390,340,[['classify'],['response']],2)
fn('classify','Classificar prioridade, prazo e equipe',"msg.dados=global.get('regras').classificar(msg.dados); return msg;",700,340,[['insert']])
fn('insert','Gravar chamado + histórico',wrap("msg.payload=global.get('banco').inserir(msg.dados); msg.statusCode=201;"),1010,340,[['response']])
comment('c3','3. Painel e consulta ao histórico',440)
http('list','GET /api/chamados','/api/chamados','get',490,'query')
fn('query','Consultar SQLite',wrap("msg.payload=global.get('banco').listar();"),450,490,[['response']])
http('history','GET histórico','/api/chamados/:id/historico','get',550,'historydb')
fn('historydb','Consultar histórico',wrap("const id=global.get('regras').validarId(msg.req.params.id); msg.payload=global.get('banco').historico(id);"),450,550,[['response']])
comment('c4','4. Atualização de status e trilha de eventos',630)
http('update','PUT status','/api/chamados/:id/status','put',690,'upvalidate')
fn('upvalidate','Validar ID e status',"try { const r=global.get('regras'); msg.idChamado=r.validarId(msg.req.params.id); msg.novoStatus=r.validarStatus(msg.payload); return [msg,null]; } catch(e) { "+err+" return [null,msg]; }",430,690,[['updatedb'],['response']],2)
fn('updatedb','Atualizar e gravar histórico',wrap("msg.payload=global.get('banco').atualizar(msg.idChamado,msg.novoStatus);"),780,690,[['response']])
fn('response','Cabeçalhos e resposta',"msg.headers={...msg.headers,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':\"default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\"}; if(!msg.headers['Content-Type']) msg.headers['Content-Type']='application/json; charset=utf-8'; return msg;",1280,470,[['out']])
add('out','http response','HTTP resposta',1510,470,statusCode='',headers={})
Path(__file__).with_name('flows.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
