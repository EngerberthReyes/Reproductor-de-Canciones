@echo off
:loop
echo Iniciando pnpm dev...
call pnpm dev
echo Reiniciando en 2 segundos...
timeout /t 2 /nobreak >nul
goto loop
