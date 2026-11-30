'use strict';
const path=require('node:path'); const fs=require('node:fs');
const {abrirBanco}=require('./lib/banco.cjs');
const publico=process.env.PUBLIC_DEMO==='1';
module.exports={
  uiPort:Number(process.env.PORT || 1880),
  uiHost:publico?'0.0.0.0':'127.0.0.1',
  httpAdminRoot:publico?false:'/editor',
  httpNodeRoot:'/',
  flowFile:'flows.json',
  flowFilePretty:true,
  editorTheme:{projects:{enabled:false}},
  functionGlobalContext:{
    regras:require('./lib/regras.cjs'),
    banco:abrirBanco(),
    arquivos:{html:fs.readFileSync(path.join(__dirname,'public','index.html'),'utf8'),css:fs.readFileSync(path.join(__dirname,'public','app.css'),'utf8'),js:fs.readFileSync(path.join(__dirname,'public','app.js'),'utf8')}
  },
  exportGlobalContextKeys:false,
  logging:{console:{level:'info',metrics:false,audit:false}}
};
