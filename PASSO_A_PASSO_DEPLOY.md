# Guia de Deploy e Configuração (Render)

Este guia vai te ensinar a hospedar seu painel de autenticação gratuitamente no **Render.com**. 

> **⚠️ IMPORTANTE SOBRE NETLIFY:**
> Você pediu para usar o Netlify, mas este projeto usa **Node.js + Banco de Dados**. O Netlify é feito para sites estáticos (HTML/CSS) e não suporta servidores contínuos como este.
> Por isso, vamos usar o **Render**, que é a melhor alternativa gratuita que suporta Node.js.

---

## Passo 1: Preparar o GitHub
1. Crie uma conta no [GitHub](https://github.com).
2. Crie um novo repositório (ex: `painel-auth`).
3. Baixe o [Git](https://git-scm.com/downloads) se não tiver.
4. Na pasta do seu projeto (onde estão os arquivos), abra o terminal e rode:
   ```bash
   git init
   git add .
   git commit -m "Primeiro commit"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/painel-auth.git
   git push -u origin main
   ```
   *(Substitua o link pelo do seu repositório)*

---

## Passo 2: Criar Aplicação no Discord
Para o login funcionar, você precisa configurar o Discord:

1. Acesse o [Discord Developer Portal](https://discord.com/developers/applications).
2. Clique em **New Application** e dê um nome (ex: "Auth System").
3. Vá em **OAuth2** (menu lateral).
4. Copie o **Client ID** e o **Client Secret** (você vai usar no Passo 3).
5. Clique em **Add Redirect** e adicione estas duas URLs:
   - `http://localhost:3000/auth/discord/callback` (Para testes no seu PC)
   - `https://SEU-APP-NO-RENDER.onrender.com/auth/discord/callback` (Você vai saber o nome exato após criar no Render, depois volte aqui para corrigir).

---

## Passo 3: Hospedar no Render (Grátis)
1. Crie uma conta no [Render.com](https://render.com).
2. Clique em **New +** -> **Web Service**.
3. Conecte seu GitHub e selecione o repositório `painel-auth`.
4. Preencha:
   - **Name:** O nome do seu site (ex: `licenseshop`).
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

5. Desça até **Environment Variables** (Variáveis de Ambiente) e adicione:
   - `NODE_ENV`: `production`
   - `SESSION_SECRET`: Digite qualquer senha longa e aleatória.
   - `DISCORD_CLIENT_ID`: Cole o ID copiado do Discord.
   - `DISCORD_CLIENT_SECRET`: Cole o Secret copiado do Discord.
   - `DISCORD_CALLBACK_URL`: `https://SEU-APP-NO-RENDER.onrender.com/auth/discord/callback`
   - `ADMIN_IDS`: Seu ID do Discord (para você ser o admin principal).

6. Clique em **Create Web Service**.

### ⚠️ Atenção sobre o Banco de Dados (SQLite vs PostgreSQL)
No plano Grátis do Render, se você usar o arquivo local (`database.sqlite`), **todos os dados serão apagados** quando o site reiniciar (o que acontece frequentemente no plano free).

**Para ter dados permanentes:**
1. No Render, clique em **New +** -> **PostgreSQL**.
2. Crie um banco grátis.
3. Copie a `Internal Database URL`.
4. Volte no seu Web Service -> Environment Variables.
5. Adicione uma nova variável: `DATABASE_URL` e cole o link do banco.
   
**O sistema já está programado para usar PostgreSQL automaticamente se detectar essa variável!**

---

## Passo 4: Finalizar
1. Espere o deploy terminar (aparecerá "Live").
2. Acesse seu site (ex: `https://seu-site.onrender.com`).
3. Tente logar com Discord.
4. Se der erro de "Redirect URI", volte no Discord Developer Portal e garanta que a URL em "Redirects" é EXATAMENTE igual à que você colocou no `.env` do Render.

---

## Como usar no seu Script
Veja o arquivo `COMO_INTEGRAR_NO_SCRIPT.md` para pegar os códigos de exemplo (Node.js, Python, Lua) para colocar no seu bot ou ferramenta.
