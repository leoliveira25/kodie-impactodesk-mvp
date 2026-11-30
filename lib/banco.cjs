'use strict';
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'); const path=require('node:path');
const regras=require('./regras.cjs');
function abrirBanco(arquivo=process.env.DB_PATH || path.join(__dirname,'..','data','impactodesk.sqlite')) {
  if(arquivo!==':memory:') fs.mkdirSync(path.dirname(path.resolve(arquivo)),{recursive:true});
  const db=new DatabaseSync(arquivo);
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;');
  db.exec(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'));
  const busca=db.prepare('SELECT * FROM chamados WHERE id=?');
  const evento=db.prepare('INSERT INTO historico (chamado_id,evento,status_anterior,status_novo,criado_em) VALUES (?,?,?,?,?)');
  const insert=db.prepare('INSERT INTO chamados (titulo,descricao,local,categoria,impacto,prioridade,responsavel,status,criado_em,prazo_em,atualizado_em) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  function transacao(fn){ db.exec('BEGIN IMMEDIATE'); try {const resultado=fn();db.exec('COMMIT');return resultado;}catch(e){db.exec('ROLLBACK');throw e;} }
  function inserir(c){return transacao(()=>{const id=Number(insert.run(c.titulo,c.descricao,c.local,c.categoria,c.impacto,c.prioridade,c.responsavel,c.status,c.criado_em,c.prazo_em,c.atualizado_em).lastInsertRowid);evento.run(id,'Cadastro e classificação automática',null,'Aberto',c.criado_em);return busca.get(id);});}
  function obter(id){const c=busca.get(id);if(!c)throw new regras.Erro(404,'Chamado não encontrado.');return c;}
  function atualizar(id,status){return transacao(()=>{const c=obter(id);if(c.status===status)return c;const permitido={'Aberto':['Em andamento'],'Em andamento':['Aberto','Concluído'],'Concluído':['Em andamento']};if(!permitido[c.status].includes(status))throw new regras.Erro(409,'Transição de status não permitida.');const agora=new Date().toISOString();db.prepare('UPDATE chamados SET status=?,atualizado_em=? WHERE id=?').run(status,agora,id);evento.run(id,'Alteração de status',c.status,status,agora);return obter(id);});}
  function listar(){return db.prepare('SELECT * FROM chamados ORDER BY id DESC').all();}
  function historico(id){obter(id);return db.prepare('SELECT * FROM historico WHERE chamado_id=? ORDER BY id DESC').all(id);}
  function seed(){if(db.prepare('SELECT COUNT(*) AS total FROM chamados').get().total) return;const exemplos=[
    ['Computador da sala de cursos sem acesso','O computador não inicia e impede a realização das aulas.','Sala de cursos','TI','Crítico','Aberto'],
    ['Lâmpada do corredor queimada','A iluminação do corredor precisa de substituição.','Corredor principal','Infraestrutura','Moderado','Em andamento'],
    ['Reposição de material para oficinas','Separar papel, canetas e cartolinas para a próxima oficina.','Almoxarifado','Materiais','Baixo','Concluído']
  ];for(const [titulo,descricao,local,categoria,impacto,status] of exemplos){const c=inserir(regras.classificar({titulo,descricao,local,categoria,impacto}));if(status!=='Aberto')atualizar(c.id,'Em andamento');if(status==='Concluído')atualizar(c.id,status);}}
  if(process.env.SEED_DEMO!=='0')seed();
  return {inserir,obter,atualizar,listar,historico,close:()=>db.close()};
}
module.exports={abrirBanco};
