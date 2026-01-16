@echo off
echo --- Configurando Git e Enviando para o GitHub ---
echo.
echo 1. Inicializando repositorio...
git init

echo.
echo 2. Adicionando arquivos...
git add .

echo.
echo 3. Criando commit...
git commit -m "Upload inicial para o Render"

echo.
echo 4. Renomeando branch principal...
git branch -M main

echo.
echo 5. Configurando link do repositorio (https://github.com/dllsd2/painel-auth.git)...
git remote remove origin 2>nul
git remote add origin https://github.com/dllsd2/painel-auth.git

echo.
echo 6. Enviando arquivos (Pode pedir login na janela que abrir)...
git push -u origin main

echo.
echo --- Concluido! ---
pause
