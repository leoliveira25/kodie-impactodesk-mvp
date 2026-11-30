'use strict';
const CATEGORIAS = ['TI','Infraestrutura','Materiais','Outros'];
const IMPACTOS = ['Baixo','Moderado','Crítico'];
const STATUS = ['Aberto','Em andamento','Concluído'];
class Erro extends Error { constructor(status, message) { super(message); this.status=status; } }
function validarCadastro(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Erro(400,'Envie um cadastro válido.');
  const dados = {};
  for (const [campo, nome, min, max] of [['titulo','Título',5,100],['descricao','Descrição',10,500],['local','Local',2,80]]) {
    if (typeof body[campo] !== 'string') throw new Erro(400,`${nome} é obrigatório.`);
    const valor = body[campo].trim();
    if (valor.length < min || valor.length > max) throw new Erro(400,`${nome}: informe entre ${min} e ${max} caracteres.`);
    dados[campo] = valor;
  }
  if (!CATEGORIAS.includes(body.categoria)) throw new Erro(400,'Categoria inválida.');
  if (!IMPACTOS.includes(body.impacto)) throw new Erro(400,'Impacto inválido.');
  return {...dados,categoria:body.categoria,impacto:body.impacto};
}
function classificar(dados, agora = new Date()) {
  const [prioridade, horas] = {Baixo:['Baixa',72],Moderado:['Média',48],'Crítico':['Alta',24]}[dados.impacto];
  const responsavel = {TI:'Equipe de TI',Infraestrutura:'Manutenção',Materiais:'Almoxarifado',Outros:'Coordenação'}[dados.categoria];
  const criado_em=agora.toISOString();
  return {...dados,prioridade,responsavel,status:'Aberto',criado_em,prazo_em:new Date(agora.getTime()+horas*3600000).toISOString(),atualizado_em:criado_em};
}
function validarId(id) {
  if (!/^\d+$/.test(String(id)) || !Number.isSafeInteger(Number(id)) || Number(id)<1) throw new Erro(400,'Protocolo inválido.');
  return Number(id);
}
function validarStatus(body) {
  if (!body || !STATUS.includes(body.status)) throw new Erro(400,'Status inválido.');
  return body.status;
}
function respostaErro(e) { return {status:e instanceof Erro?e.status:500,body:{erro:e instanceof Erro?e.message:'Falha interna. Tente novamente.'}}; }
module.exports={Erro,validarCadastro,classificar,validarId,validarStatus,respostaErro};
