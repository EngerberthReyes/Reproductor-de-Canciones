@echo off
:loop
echo Iniciando npm run dev...
call npm run dev
echo Reiniciando en 2 segundos...
timeout /t 2 /nobreak >nul
goto loop
