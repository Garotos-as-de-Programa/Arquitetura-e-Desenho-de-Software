@echo off
chcp 65001 >nul
title SGC Lattice People Platform - Servidor Web e Aplicacao (Porta 3000)
echo ============================================================================
echo   Iniciando SGC (Sistema de Gestao de Competencias - Analogo Lattice)...
echo   Abrindo navegador em: http://localhost:3000
echo ============================================================================
start "" "http://localhost:3000"
node "%~dp0app\server.js"
pause
