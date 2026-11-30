@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Instale o Node.js 22 LTS antes de continuar. & pause & exit /b 1)
echo Abra http://127.0.0.1:1880/ no navegador.
node servidor-teste.cjs
pause
