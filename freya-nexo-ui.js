// Freya na nuvem — ligação dos botões do Nexo Currículo (tela).
// Incluir DEPOIS de freya-nuvem-nexo.js:
//   <script src="freya-nuvem-nexo.js"></script>
//   <script src="freya-nexo-ui.js"></script>
//
// Este arquivo cuida do que a tela precisa garantir:
//  - aviso de privacidade antes do primeiro uso (só chama a rede se aceitar);
//  - a sugestão aparece numa caixinha e NÃO substitui o texto sozinha —
//    a pessoa clica em "Usar esta sugestão" ou "Manter meu texto";
//  - erro amigável em português, sem travar o editor;
//  - interruptor "Ajuda da Freya na nuvem" para desligar quando quiser.
// Quem chama continua responsável por mandar SÓ o campo clicado
// (nunca contato, documento, foto nem o currículo inteiro).
(function () {
  "use strict";
  var F = window.FreyaNuvemNexo;
  if (!F) { console.warn("Freya: freya-nuvem-nexo.js não foi carregado antes de freya-nexo-ui.js"); return; }

  var ACOES = {
    "melhorar-resumo": F.melhorarResumo,
    "descrever-experiencia": F.descreverExperiencia,
    "carta-apresentacao": F.gerarCarta,
    "adaptar-vaga": F.adaptarVaga
  };

  function caixaDeSugestao(botao) {
    var caixa = botao.nextElementSibling;
    if (caixa && caixa.classList && caixa.classList.contains("freya-sugestao")) return caixa;
    caixa = document.createElement("div");
    caixa.className = "freya-sugestao";
    caixa.setAttribute("role", "status");
    caixa.style.cssText = "margin:8px 0;padding:10px;border:1px solid #ccc;border-radius:8px;display:none;white-space:pre-wrap";
    botao.parentNode.insertBefore(caixa, botao.nextSibling);
    return caixa;
  }

  function mostrarMensagem(botao, texto) {
    var caixa = caixaDeSugestao(botao);
    caixa.textContent = texto;
    caixa.style.display = "block";
  }

  function mostrarSugestao(botao, campo, sugestao) {
    var caixa = caixaDeSugestao(botao);
    caixa.textContent = "";
    var titulo = document.createElement("strong");
    titulo.textContent = "Sugestão da Freya (seu texto ainda não mudou):";
    var corpo = document.createElement("p");
    corpo.textContent = sugestao;
    var usar = document.createElement("button");
    usar.type = "button"; usar.textContent = "Usar esta sugestão";
    var manter = document.createElement("button");
    manter.type = "button"; manter.textContent = "Manter meu texto";
    usar.addEventListener("click", function () {
      campo.value = sugestao;
      // Avisa o editor para salvar/atualizar a prévia como numa digitação.
      campo.dispatchEvent(new Event("input", { bubbles: true }));
      campo.dispatchEvent(new Event("change", { bubbles: true }));
      caixa.style.display = "none";
    });
    manter.addEventListener("click", function () { caixa.style.display = "none"; });
    caixa.appendChild(titulo); caixa.appendChild(corpo);
    caixa.appendChild(usar); caixa.appendChild(document.createTextNode(" "));
    caixa.appendChild(manter);
    caixa.style.display = "block";
  }

  // ligarBotao({ botao, campo, acao, montarTexto? })
  //  botao: elemento <button type="button"> já na página
  //  campo: textarea/input que recebe a sugestão se a pessoa aprovar
  //  acao: "melhorar-resumo" | "descrever-experiencia" | "carta-apresentacao" | "adaptar-vaga"
  //  montarTexto (opcional): função que devolve SÓ o texto daquele campo
  //    (ex.: carta = cargo desejado + resumo autorizado). Sem ela, usa campo.value.
  function ligarBotao(opcoes) {
    var botao = opcoes.botao, campo = opcoes.campo, chamar = ACOES[opcoes.acao];
    if (!botao || !campo || !chamar) { console.warn("Freya: ligarBotao precisa de botao, campo e acao válida", opcoes); return; }
    botao.addEventListener("click", async function () {
      if (F.precisaAviso()) {
        if (!window.confirm(F.AVISO_PRIVACIDADE)) return; // recusou: nada sai do navegador
        F.aceitarAviso();
      }
      var texto = opcoes.montarTexto ? opcoes.montarTexto() : campo.value;
      var rotulo = botao.textContent;
      botao.disabled = true; botao.textContent = "Freya está escrevendo…";
      try {
        var sugestao = await chamar(texto);
        mostrarSugestao(botao, campo, sugestao);
      } catch (e) {
        mostrarMensagem(botao, e && e.message ? e.message : "A Freya não conseguiu ajudar agora. Tente de novo em instantes.");
      } finally {
        botao.disabled = false; botao.textContent = rotulo;
      }
    });
  }

  // criarInterruptor(elemento): põe dentro do elemento um interruptor
  // "Ajuda da Freya na nuvem" ligado/desligado, respeitando o aviso.
  function criarInterruptor(container) {
    if (!container) return;
    var rotulo = document.createElement("label");
    var caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.checked = F.estaLigada();
    caixa.addEventListener("change", function () {
      if (caixa.checked) {
        if (F.precisaAviso() && !window.confirm(F.AVISO_PRIVACIDADE)) { caixa.checked = false; return; }
        if (F.precisaAviso()) F.aceitarAviso();
        F.ligar();
      } else {
        F.desligar();
      }
      caixa.checked = F.estaLigada();
    });
    rotulo.appendChild(caixa);
    rotulo.appendChild(document.createTextNode(" Ajuda da Freya na nuvem (grátis, sem configurar nada; só o campo que você clicar é enviado)"));
    container.appendChild(rotulo);
  }

  window.FreyaNexoUI = { ligarBotao: ligarBotao, criarInterruptor: criarInterruptor };
})();
