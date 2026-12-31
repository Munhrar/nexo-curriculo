<!--
  README completo e pronto para colar como README.md do repositório
  github.com/Munhrar/nexo-curriculo. Baseado no README atual do projeto,
  com a seção da Freya na nuvem. Título limpo, banner/emblema Orion padrão
  que já está no repo (banner.png) — não trocar a arte.
-->
<p align="center">
  <img src="banner.png" alt="Nexo Currículo — Crie seu currículo grátis, sem cartão e sem pagar nada" width="100%">
</p>

# Nexo Currículo

Criador de currículos **gratuito de verdade**: não precisa de cartão de
crédito, não precisa pagar nada e não precisa nem de cadastro. Explore
**2.000 modelos**, personalize tudo no navegador e baixe em **PDF A4 sem
marca d'água**.

Site 100% estático (HTML + CSS + JS, sem etapa de build): seus dados ficam
salvos localmente no seu navegador e são aplicados automaticamente ao
trocar de modelo, de página ou de carta de apresentação.

## Freya na nuvem — ajuda para escrever, grátis e sem configurar nada

A **Freya**, assistente do Orion, ajuda você a escrever o currículo direto
no editor, com botões ao lado dos campos:

- **"Melhorar meu resumo com a Freya"** — reescreve seu resumo profissional.
- **"Descrever melhor com a Freya"** — melhora a descrição de cada experiência.
- **"Gerar carta com a Freya"** — monta a carta de apresentação.
- **"Adaptar para esta vaga com a Freya"** — ajusta o texto para a vaga colada.

É **automática e gratuita**: não precisa criar conta, não precisa de chave,
não precisa configurar nada — é só clicar. A sugestão aparece numa caixinha
e **nunca substitui seu texto sozinha**: você decide usar ou manter o que
escreveu.

**Privacidade, em português simples:** antes do primeiro uso aparece um
aviso explicando tudo. Só o texto do campo que você clicar para melhorar é
enviado para gerar a sugestão — seu contato, documento, foto e o restante
do currículo nunca são enviados, e nada fica guardado no serviço. Você pode
**desligar a Freya quando quiser** no interruptor "Ajuda da Freya na nuvem"
e o Nexo continua funcionando sem ela.

**Limites honestos:** a Freya roda numa cota gratuita diária compartilhada
entre os apps Orion. Em dia de muito uso, ela pode avisar que atingiu o
limite de hoje e voltar no dia seguinte — sem custo e sem travar seu
currículo, que continua salvo e editável normalmente. A Freya precisa de
internet; o resto do Nexo segue funcionando offline como sempre.

## Destaques

- **2.000 modelos** — catálogo que combina 25 estruturas de layout
  distintas com 8 acabamentos tipográficos e 10 paletas profissionais,
  com galeria filtrável por profissão, foto, colunas e estilo, e
  comparador lado a lado de 2 estilos com os seus dados.
- **Editor em abas** — preencha experiências, competências com nível e
  projetos em abas organizadas, com salvamento automático no navegador.
- **Freya na nuvem** — ajuda gratuita para escrever resumo, experiências,
  carta e adaptação para a vaga, sem conta, sem chave e sem configuração
  (detalhes e privacidade na seção acima).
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
cadastro e sem pagar nada. Para usar a Freya, clique num dos botões dela
ao lado dos campos e aceite o aviso de privacidade no primeiro uso.

### Publicar a sua cópia (grátis)

O site é 100% estático e sobe direto em qualquer hospedagem estática —
GitHub Pages, Netlify, Vercel ou Cloudflare Pages, sem configuração de
build. O passo a passo completo (incluindo ativar o PWA offline e o botão
"instalar") está em [`README-DEPLOY.md`](README-DEPLOY.md).

> O PWA offline (service worker) só funciona via HTTP/HTTPS — abrir os
> arquivos pela pasta (`file://`) não o ativa, mas o editor funciona
> normalmente. A Freya na nuvem precisa de internet; sem ela, só os botões
> da Freya avisam, e o editor continua normal.

## Estrutura do repositório

- `index.html` — página inicial
- `modelos.html` — galeria dos 2.000 modelos
- `editor.html` / `editor.js` / `editor.css` — editor do currículo
- `carta.html` — carta de apresentação
- `ats.html` — guia e verificador ATS
- `freya-nuvem-nexo.js` / `freya-nexo-ui.js` — Freya na nuvem (botões de
  ajuda para escrever; sem chave no cliente, desligável)
- `templates-data.js` / `resume-templates.css` / `resume-renderer.js` —
  catálogo e renderização dos modelos
- `manifest.json` / `sw.js` / `icon.svg` — PWA offline
- `README-DEPLOY.md` — como publicar o site
