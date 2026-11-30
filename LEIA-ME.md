# ImpactoDesk — Tecnologia para o Impacto Social

**Desafio 3 | MVP Low-Code para um problema operacional**  
Organização fictícia: ONG Conexão Solidária  
Créditos sugeridos: Leonardo Ferreira de Oliveira (projeto individual; confirme antes de entregar).

## 1. Contexto, problema e solução

A ONG fictícia promove oficinas, aulas e atividades comunitárias. Solicitações de manutenção, TI e materiais são comunicadas verbalmente ou por mensagens, sem um registro central. Isso pode gerar perdas, retrabalho e interrupções de atividades. O público diretamente afetado é formado por voluntários, colaboradores, coordenação e equipes responsáveis; indiretamente, pelos beneficiários das atividades.

O ImpactoDesk centraliza essas solicitações em um formulário, classifica cada chamado automaticamente, armazena os dados em um banco SQLite e exibe um painel com protocolos, responsáveis, prazos, status e histórico. Espera-se reduzir perdas de informações, tornar o acompanhamento mais transparente e facilitar a priorização. Esses são resultados esperados, não impactos medidos em uma organização real.

## 2. Instalação no Windows (VS Code ou Prompt de Comando)

1. Instale o **Node.js 22 LTS**, versão 22.13 ou superior dentro da linha 22, em https://nodejs.org/. Marque a instalação do npm e PATH. Feche e reabra o VS Code após instalar.
2. Extraia o ZIP inteiro em uma pasta simples, por exemplo `C:\Projetos\ImpactoDesk`. Não execute de dentro do ZIP.
3. Abra o VS Code (https://code.visualstudio.com/), escolha **Arquivo > Abrir pasta** e selecione a pasta ImpactoDesk que contém `package.json`. Use Visual Studio Code, não Visual Basic.
4. Clique em **Terminal > Novo Terminal**. Confira que está na pasta certa com `dir`.
5. Verifique a instalação: `node -v` e `npm.cmd -v`. A versão do Node deve começar por v22. Se o Windows bloquear scripts PowerShell, use `npm.cmd` em vez de `npm`.
6. Digite `npm.cmd install`. Isso instala Node-RED na pasta local do projeto; não é necessário instalar Node-RED globalmente.
7. Digite `npm.cmd start`. Mantenha o terminal aberto.
8. No navegador, abra **http://127.0.0.1:1880/** para usar o MVP. O editor visual fica em **http://127.0.0.1:1880/editor/**.
9. O fluxo já está carregado pelo arquivo `flows.json`. Não é preciso criar um projeto vazio nem importar manualmente. Clique em Deploy/Implantar somente se fizer alterações.
10. Para encerrar, pressione Ctrl+C no terminal. Para abrir novamente, execute `npm.cmd start` na pasta.

### Atalho Windows

Você pode executar `INICIAR-NODE-RED.bat` com duplo clique, depois de instalar o Node.js. O script instala a dependência se necessário e inicia a aplicação. Não abra duas instâncias ao mesmo tempo.

### Alternativa para testar sem instalar Node-RED

Se a internet ou o npm estiver indisponível, execute `INICIAR-TESTE-LOCAL.bat` ou `node servidor-teste.cjs`. Abra http://127.0.0.1:1880/. Esse servidor usa o mesmo banco e as mesmas regras, mas não tem o editor visual do Node-RED. Ele serve para testar o MVP, não substitui a demonstração Low-Code. Feche-o antes de iniciar o Node-RED.

## 3. Roteiro prático de demonstração

No primeiro acesso aparecem três chamados fictícios: um aberto, um em andamento e um concluído. O painel indica 3 chamados, 1 aberto, 1 em andamento, 1 concluído e 1 de alta prioridade pendente.

1. Na seção Novo chamado, informe:
   - Título: Impressora sem funcionar
   - Local: Sala de cursos
   - Categoria: TI
   - Impacto: Crítico
   - Descrição: A impressora não imprime os materiais necessários para a oficina.
2. Clique em **Registrar chamado**. O sistema gera um protocolo (IMP-0004 se este for o primeiro novo registro), status Aberto, prioridade Alta, Equipe de TI e prazo de 24 horas corridas a partir do cadastro.
3. Observe que o total aumenta e o contador de alta prioridade pendente também.
4. Localize o chamado pela pesquisa e altere o status para **Em andamento**, depois **Concluído**. Observe os indicadores. Não se pula diretamente de Aberto para Concluído.
5. Clique em **Histórico** e verifique os três eventos: cadastro e as duas alterações.
6. Recarregue a página: os registros continuam gravados. Para comprovar a persistência local, encerre o servidor e inicie novamente; o chamado deve continuar disponível.
7. Tente cadastrar sem preencher um campo obrigatório, para mostrar a validação. O backend também valida as entradas.
8. Teste pesquisa e filtro por status. Abra o editor Node-RED para explicar a automação.

## 4. Workflow automatizado

```text
HTTP POST /api/chamados
         |
   Validar formulário ---- inválido ---> resposta HTTP 400
         | válido
   Classificar prioridade, prazo e equipe
         |
   Gravar chamado + histórico no SQLite
         |
   Resposta HTTP 201 ---> Atualização do painel
```

O Node-RED tem quatro trilhas visuais: entrega da interface, cadastro e automação, consulta ao painel/histórico e atualização de status. Os nós Function chamam regras reutilizáveis e uma camada SQLite; as conexões, entradas HTTP e saídas são configuradas visualmente. O fluxo de cadastro não necessita de intervenção humana para classificar a demanda.

| Impacto | Prioridade | Prazo corrido |
| --- | --- | --- |
| Baixo | Baixa | 72 horas |
| Moderado | Média | 48 horas |
| Crítico | Alta | 24 horas |

| Categoria | Encaminhamento interno (responsável registrado) |
| --- | --- |
| TI | Equipe de TI |
| Infraestrutura | Manutenção |
| Materiais | Almoxarifado |
| Outros | Coordenação |

Não há envio de e-mail ou mensagem externa. O encaminhamento corresponde à atribuição automática de uma equipe no registro. Os prazos são regras fictícias de triagem, não garantias de atendimento.

## 5. Banco de dados

O SQLite é criado automaticamente em `data/impactodesk.sqlite` no primeiro início, sem instalar MySQL. O SQL está em `lib/schema.sql`. Não apague o banco se quiser manter seus registros. O banco usa chaves primárias, estrangeira, validações e transações para gravar o chamado com seu histórico.

- `chamados`: id (PK), titulo, descricao, local, categoria, impacto, prioridade, responsavel, status, criado_em, prazo_em, atualizado_em.
- `historico`: id (PK), chamado_id (FK), evento, status_anterior, status_novo, criado_em.
- Relacionamento: um chamado pode ter vários eventos (1:N).
- Os timestamps são armazenados em UTC e exibidos no fuso de São Paulo.

Para consultar diretamente no terminal, com o servidor iniciado pelo menos uma vez:

```powershell
node -e "const {DatabaseSync}=require('node:sqlite'); const db=new DatabaseSync('data/impactodesk.sqlite'); console.table(db.prepare('SELECT id,titulo,prioridade,status FROM chamados').all()); db.close()"
```

Para iniciar sem exemplos, antes da primeira execução, use `$env:SEED_DEMO='0'` no PowerShell. Isso não apaga registros existentes. O aviso `ExperimentalWarning: SQLite` do Node 22 é esperado; não é erro de cadastro.

## 6. Arquivos e onde editar

| Arquivo | Função |
| --- | --- |
| `public/index.html` | Formulário, painel, créditos e estrutura visual |
| `public/app.css` | Estilos e responsividade |
| `public/app.js` | Comunicação com a API, filtros, indicadores e histórico |
| `flows.json` | Workflow visual do Node-RED |
| `settings.js` | Configuração de porta, editor, banco e recursos |
| `lib/regras.cjs` | Regras de validação e classificação |
| `lib/banco.cjs` | Persistência e operações SQLite |
| `lib/schema.sql` | Estrutura das duas tabelas |
| `servidor-teste.cjs` | Alternativa local sem dependências externas |
| `test/` | Testes automatizados |
| `package.json` | Dependências e comandos npm |
| `ENTREGA-MOODLE.txt` | Texto pronto para adaptar e colar |
| `RESULTADO-TESTES.txt` | Resultado dos testes executados |

Para corrigir o nome da equipe, edite a seção Equipe de `public/index.html`, salve e reinicie o servidor. Faça também a correção em `ENTREGA-MOODLE.txt`. O arquivo `gerar-fluxo.py` é opcional, apenas usado para regenerar o JSON original; não precisa instalar Python para executar o MVP. Não o execute após editar o fluxo pelo editor se quiser preservar essas alterações.

## 7. Testes automatizados

- Execute `npm.cmd test` para os testes das regras, banco, API no servidor alternativo e execução simulada dos nós de cadastro. Não precisa instalar dependências para esse comando.
- Após `npm.cmd install`, execute `npm.cmd run test:node-red` para testar o contrato HTTP no runtime real do Node-RED. O teste usa uma porta livre e um banco temporário; não altera seu banco de demonstração.
- Nesta preparação, os cinco testes de `npm test` passaram em Node.js 22.16.0. A instalação do Node-RED foi impedida pelo DNS/rede do ambiente de preparação. Por isso, o runtime real não foi validado aqui. Também houve bloqueio de navegação no Chromium, então a validação visual/interativa no navegador precisa ser feita localmente pelo roteiro acima.

## 8. Publicação para entregar no Moodle (Render)

O endereço 127.0.0.1 é local e não funciona para o professor. É necessário publicar em uma conta de hospedagem sua. A publicação não foi realizada nesta preparação.

### A. Subir o código no GitHub

1. Acesse https://github.com/ e crie um repositório chamado `impactodesk-mvp` (privado ou público).
2. No repositório, use **Add file > Upload files** para enviar o conteúdo da pasta ImpactoDesk, preservando as subpastas `public`, `lib` e `test`. Inclua `.gitignore`, `.nvmrc`, `package.json`, `flows.json` e `settings.js` na raiz. Não envie o ZIP como único arquivo. Não envie `node_modules`, a pasta `data` ou credenciais. Se existir `package-lock.json` criado pelo npm, inclua-o.
3. Clique em Commit changes. Alternativamente, use GitHub Desktop ou Git para publicar a pasta local.

### B. Criar o serviço no Render

1. Acesse https://render.com/ e entre com sua conta.
2. Clique em New > Web Service e conecte o repositório GitHub que criou.
3. Selecione runtime **Node**. Deixe Root Directory vazio se `package.json` estiver na raiz.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Em Environment Variables, adicione `PUBLIC_DEMO=1` e `NODE_VERSION=22.16.0`. O Render define `PORT` automaticamente; não use a porta fixa local. O modo público desativa o editor Node-RED e permite o acesso ao painel pelo endereço fornecido pela hospedagem.
7. Escolha o plano. No gratuito, o armazenamento local é temporário: os dados podem ser perdidos quando o serviço reiniciar, hibernar ou for republicado. O banco volta a ser criado com os exemplos. Se a persistência entre reinícios for exigida, use um serviço pago com disco persistente ou outra hospedagem persistente.
8. Para o plano pago com disco, monte o disco em `/opt/render/project/src/storage` e adicione `DB_PATH=/opt/render/project/src/storage/impactodesk.sqlite` em Environment Variables. O SQLite ficará nesse disco; mantenha uma instância do serviço.
9. Clique em Create Web Service/Deploy. Acompanhe os logs. O endereço será exibido pelo Render; copie o endereço real, sem acrescentar `/editor`.
10. Abra o endereço em uma janela anônima e faça um cadastro fictício; altere status, recarregue e confira o histórico. Guarde evidências para a entrega (capturas do painel e do editor local). Se usar plano grátis, verifique novamente perto da avaliação.

**Atenção:** este MVP público não tem autenticação para os usuários do painel, propositalmente para facilitar a avaliação. Qualquer visitante que conheça o endereço pode consultar e modificar os dados fictícios. Não inclua CPF, contatos, dados de beneficiários ou outras informações pessoais. Para uso real, implemente autenticação, permissões, proteção contra abuso, políticas de privacidade e backups.

Referências oficiais:
- Node-RED local: https://nodered.org/docs/getting-started/local
- Configuração: https://nodered.org/docs/user-guide/runtime/configuration
- SQLite no Node 22: https://nodejs.org/download/release/v22.13.0/docs/api/sqlite.html
- Render gratuito: https://render.com/docs/free
- Disco persistente: https://render.com/docs/disks

## 9. Solução de erros comuns

- **Cannot GET /**: pare outros serviços na porta 1880. Confira se iniciou esta pasta com `npm.cmd start`, não um Node-RED global vazio. Abra a raiz `/` para o painel e `/editor/` para os fluxos.
- **Host inválido / Origem não autorizada**: não reutilize as configurações do projeto anterior; este pacote usa as próprias configurações e a API no mesmo endereço do painel. Abra pelo endereço exato informado pelo servidor.
- **ECONNREFUSED / Não foi possível conectar**: confira se o terminal continua aberto e se há erro de inicialização.
- **EADDRINUSE**: outra aplicação ocupa a porta. Feche-a ou execute no PowerShell `$env:PORT='1890'; npm.cmd start` e abra `http://127.0.0.1:1890/` e `/editor/`. Para voltar, use `Remove-Item Env:PORT` antes de iniciar.
- **Cannot find module node:sqlite / ERR_UNKNOWN_BUILTIN_MODULE**: instale Node 22.13 ou superior da linha 22.
- **npm.ps1 bloqueado**: use `npm.cmd` ou o Prompt de Comando.
- **Erro de DNS ou rede em npm install**: verifique conexão e acesso ao registro npm; use o modo alternativo para testar localmente enquanto resolve a instalação.
- **Editor não abre no Render**: esperado; o editor foi desativado no modo público. Use o editor local para demonstrar o workflow.

## 10. Checklist da entrega

- [x] Problema, público e solução definidos.
- [x] Interface, formulário, banco, painel e fluxo implementados.
- [x] Regras, banco e API alternativa passaram nos testes automatizados.
- [ ] Instalar e testar no Node-RED real e navegar no painel.
- [ ] Confirmar nome de todos os integrantes.
- [ ] Publicar e testar o link em janela anônima.
- [ ] Colar o link real e a descrição no Moodle.

## 11. Apresentação oral sugerida (1 minuto)

O ImpactoDesk foi criado para uma organização social fictícia que tinha dificuldade de controlar solicitações operacionais. O objetivo é centralizar pedidos de manutenção, materiais e TI. Quando um voluntário cadastra uma solicitação, o workflow do Node-RED valida os campos, calcula a prioridade e o prazo, atribui uma equipe e grava os dados no SQLite. O painel mostra os chamados, permite atualizar o status e consultar o histórico. Assim, espera-se reduzir a perda de informações e melhorar o acompanhamento, sem construir um sistema complexo. Nesta demonstração utilizamos apenas dados fictícios.
