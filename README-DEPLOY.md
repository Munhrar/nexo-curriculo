# Publicando o Nexo (e ativando o PWA offline)

O site é 100% estático (HTML + CSS + JS, sem etapa de build), então sobe direto em qualquer hospedagem estática. O **PWA offline (service worker) só funciona via HTTP/HTTPS** — abrir os arquivos pela pasta (`file://`) não o ativa. As instruções abaixo deixam o modo offline e o botão "instalar" funcionando.

> Todos os caminhos nos arquivos (`sw.js`, `manifest.json`, `icon.svg`) são relativos, então o site funciona tanto na raiz (`seu-dominio.com`) quanto em subpasta (`usuario.github.io/repo/`).

---

## Opção A — GitHub Pages (recomendada, gratuita)

Pré-requisito: uma conta no GitHub e o Git instalado (ou usar direto pelo navegador).

1. Crie um repositório vazio no GitHub, ex.: `nexo-curriculo`.
2. Dentro da pasta do projeto, inicie o git e envie o conteúdo:

   ```bash
   git init
   git add .
   git commit -m "Nexo: site estático com PWA offline"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/nexo-curriculo.git
   git push -u origin main
   ```

3. No GitHub, vá em **Settings → Pages**.
   - Em **Build and deployment**, escolha **Source: "Deploy from a branch"**.
   - Branch: `main`, pasta: **/ (root)**.
   - Clique em **Save**.
4. Aguarde ~1 min. O site sobe em:

   ```
   https://SEU_USUARIO.github.io/nexo-curriculo/
   ```

Pronto. O HTTPS é automático, e com ele o service worker (modo offline) e o manifest (instalar) passam a funcionar.

> **Dica:** se quiser o domínio `https://SEU_USUARIO.github.io/` (sem o nome do repositório), crie o repositório com o nome exato `SEU_USUARIO.github.io` e publique de lá.

---

## Opção B — Netlify / Vercel / Cloudflare Pages

Também funcionam e dão HTTPS + PWA automaticamente:

- **Netlify:** acesse `netlify.com` → **Add new site → Deploy manually** → arraste a pasta do projeto. Sobe na hora com um link `.netlify.app`.
- **Vercel:** `vercel.com` → **New Project → import a Git repo** (ou drag-and-drop local).
- **Cloudflare Pages:** "Direct Upload" da pasta.

Nenhum destes precisa de configuração de build: como não há `package.json`, eles detectam como estático e publicam os arquivos como estão.

---

## Como confirmar que o PWA está funcionando

Com o site aberto no link HTTPS (Chrome/Edge):

1. **Instalar:** no canto da barra de endereço deve aparecer o ícone de "instalar" (⊕) — ou em DevTools → aba **Application → Manifest**, confirme que o manifest carregou.
2. **Offline:** DevTools → **Application → Service workers**, veja que o `sw.js` está "activated". Depois, em **Network**, selecione **Offline** e recarregue a página: o site continua abrindo (cache-first).
3. **Compartilhar por link:** na home, clique em **"Copiar link do meu currículo"** após preencher dados. Cole o link em outra aba (ou em modo anônimo) — o editor abre já carregando o mesmo currículo (sem e-mail/telefone/foto, por privacidade).

---

## Atualizando o site depois (importantes)

- **Novo deploy:** basta `git add . && git commit -m "..." && git push` (GitHub Pages) ou arrastar de novo (Netlify). O service worker recarrega em segundo plano.
- **Cache antigo:** o SW tem `CACHE = "nexo-cache-v1"` no `sw.js`. Se mudar HTML/CSS/JS e quiser forçar todo mundo a pegar a versão nova, mude esse sufixo (ex.: `nexo-cache-v2`). O antigo é descartado automaticamente no próximo `activate`.
- **Fallback do link:** se o usuário abrir o site pela pasta local (`file://`), o SW não registra (propositalmente) e o botão de compartilhar abre a página em nova aba. É o comportamento esperado fora de HTTPS.
