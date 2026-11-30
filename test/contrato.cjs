'use strict';
const assert=require('node:assert/strict');
const exemplo={titulo:'Impressora sem funcionar',descricao:'A impressora não imprime os materiais da oficina.',local:'Sala de cursos',categoria:'TI',impacto:'Crítico'};
async function contrato(base){
 async function req(url,method='GET',payload){const r=await fetch(base+url,{method,headers:{'Content-Type':'application/json'},...(payload!==undefined?{body:JSON.stringify(payload)}:{})});return {status:r.status,body:await r.json()};}
 const page=await fetch(base+'/');assert.equal(page.status,200);assert.match(await page.text(),/ImpactoDesk/);for(const asset of ['/app.css','/app.js'])assert.equal((await fetch(base+asset)).status,200);
 assert.equal((await req('/api/chamados')).status,200);
 assert.equal((await req('/api/chamados','POST',{})).status,400);
 const criado=await req('/api/chamados','POST',exemplo);assert.equal(criado.status,201);const c=criado.body;assert.equal(c.prioridade,'Alta');assert.equal(c.responsavel,'Equipe de TI');assert.equal(c.status,'Aberto');assert.equal(Date.parse(c.prazo_em)-Date.parse(c.criado_em),86400000);
 const prefix='/api/chamados/'+c.id;assert.equal((await req(prefix+'/status','PUT',{status:'Concluído'})).status,409);assert.equal((await req(prefix+'/status','PUT',{status:'Inválido'})).status,400);
 assert.equal((await req(prefix+'/status','PUT',{status:'Em andamento'})).body.status,'Em andamento');assert.equal((await req(prefix+'/status','PUT',{status:'Concluído'})).body.status,'Concluído');assert.equal((await req(prefix+'/historico')).body.length,3);assert.equal((await req('/api/chamados/999999/historico')).status,404);assert.ok((await req('/api/chamados')).body.some(x=>x.id===c.id&&x.status==='Concluído'));
}
module.exports={contrato,exemplo};
