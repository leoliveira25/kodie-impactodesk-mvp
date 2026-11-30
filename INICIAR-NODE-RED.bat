@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instale o Node.js 22 LTS antes de continuar. & pause & exit /b 1)
if not exist node_modules\node-red\red.js (
  echo Instalando dependencias do Node-RED...
  call npm.cmd install
  if errorlevel 1 (echo Falha na instalacao. Confira sua conexao. & pause & exit /b 1)
)
echo Painel: http://127.0.0.1:1880/
echo Editor: http://127.0.0.1:1880/editor/
call npm.cmd start
pause
