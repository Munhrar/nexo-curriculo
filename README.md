<p align="center">
  <img src="banner.png" alt="Nexo Currículo — Crie seu currículo grátis, sem cartão e sem pagar nada" width="100%">
</p>

Criador de currículos **gratuito de verdade**: não precisa de cartão de
crédito, não precisa pagar nada e não precisa nem de cadastro. Explore
**2.000 modelos**, personalize tudo no navegador e baixe em **PDF A4 sem
marca d'água**.

Site 100% estático (HTML + CSS + JS, sem etapa de build): seus dados ficam
salvos localmente no seu navegador e são aplicados automaticamente ao
trocar de modelo, de página ou de carta de apresentação.

## Destaques

- **2.000 modelos** — catálogo que combina 25 estruturas de layout
  distintas com 8 acabamentos tipográficos e 10 paletas profissionais,
  com galeria filtrável por profissão, foto, colunas e estilo, e
  comparador lado a lado de 2 estilos com os seus dados.
- **Editor em abas** — preencha experiências, competências com nível e
  projetos em abas organizadas, com salvamento automático no navegador.
- **Carta de apresentação integrada** — gere a carta com a mesma
  identidade visual do currículo.
- **Verificador ATS** — cole a descrição da vaga para descobrir
  palavras-chave ausentes, medir a aderência do currículo e corrigir as
  lacunas antes de enviar; modelos de coluna única (como Clássico Harvard
  e ATS Puro Universal) para sistemas de triagem como Gupy e Workday.
- **PDF A4 sem marca d'água** — clique em **Baixar PDF** e escolha
  "Salvar como PDF" na janela de impressão: folha A4 exata, cores
  preservadas.
- **Compartilhar por link** — botão "Copiar link do meu currículo": o
  editor abre já carregando o mesmo currículo, sem e-mail/telefone/foto,
  por privacidade.
- **PWA offline** — publicado via HTTPS, o site pode ser instalado e
  continua abrindo sem internet (service worker + manifest).
- **Tema claro/escuro** com preferência salva.

## Como usar

### Usar direto no navegador

Abra o `index.html` (ou a versão publicada do site), escolha um modelo em
**Modelos**, preencha seus dados no **Editor** e baixe em PDF. Sem
cadastro e sem pagar nada.

### Publicar a sua cópia (grátis)

O site é 100% estático e sobe direto em qualquer hospedagem estática —
GitHub Pages, Netlify, Vercel ou Cloudflare Pages, sem configuração de
build. O passo a passo completo (incluindo ativar o PWA offline e o botão
"instalar") está em [`README-DEPLOY.md`](README-DEPLOY.md).

> O PWA offline (service worker) só funciona via HTTP/HTTPS — abrir os
> arquivos pela pasta (`file://`) não o ativa, mas o editor funciona
> normalmente.

## Estrutura do repositório

- `index.html` — página inicial
- `modelos.html` — galeria dos 2.000 modelos
- `editor.html` / `editor.js` / `editor.css` — editor do currículo
- `carta.html` — carta de apresentação
- `ats.html` — guia e verificador ATS
- `templates-data.js` / `resume-templates.css` / `resume-renderer.js` —
  catálogo e renderização dos modelos
- `manifest.json` / `sw.js` / `icon.svg` — PWA offline
- `README-DEPLOY.md` — como publicar o site
