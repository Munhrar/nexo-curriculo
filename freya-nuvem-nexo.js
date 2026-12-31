// Freya na nuvem — patch do Nexo Currículo (site estático HTML/JS PWA).
// Módulo cliente solto: incluir com <script src="freya-nuvem-nexo.js"></script>
// e chamar window.FreyaNuvemNexo.melhorarResumo(texto) etc. Sem chave no
// cliente, sem conta, sem configuração para o cliente leigo.
//
// REGRA DE PRIVACIDADE (responsabilidade da tela que chama): enviar SÓ o
// campo que a pessoa clicou para melhorar (resumo, uma experiência, o texto
// da carta ou a descrição da vaga). NUNCA enviar contato, documento, foto
// nem o currículo inteiro. Este módulo não varre o texto à procura de
// CPF/e-mail/telefone — quem monta a chamada é a tela, e ela manda só o
// campo clicado. O módulo só limita o tamanho e exige o aviso aceito.

// ============================================================
// URL publicada do serviço (único lugar).
// ============================================================
const FREYA_NUVEM_URL = "https://orion-freya-nuvem.cmteduandrade.workers.dev/freya";

const MAX_TEXTO = 12000; // mesmo limite do serviço; recusado antes de enviar
const CHAVE_INSTALACAO = "orion-freya-nexo-instalacao";
const CHAVE_AVISO_ACEITO = "orion-freya-nexo-aviso-aceito";
const CHAVE_DESLIGADA = "orion-freya-nexo-desligada";

const AVISO_PRIVACIDADE =
  "A Freya ajuda a escrever seu currículo usando a nuvem do Orion, de graça " +
  "e sem você configurar nada. Só o texto do campo que você clicar para " +
  "melhorar é enviado para gerar a sugestão — seu contato, documento, foto " +
  "e o restante do currículo nunca são enviados, e nada fica guardado no " +
  "serviço. Você pode desligar a Freya quando quiser e o Nexo continua " +
  "funcionando sem ela. Quer usar?";

class FreyaNuvemErro extends Error {
  constructor(codigo, mensagem) {
    super(mensagem);
    this.name = "FreyaNuvemErro";
    this.codigo = codigo; // aviso-pendente | desligada | texto-vazio | texto-grande | limite | indisponivel
  }
}

// Dependências trocáveis só para teste local (serviço falso); no site ficam
// os padrões: fetch do navegador, localStorage e a URL acima.
const config = { url: FREYA_NUVEM_URL, fetchFn: null, storage: null };

function configurar(opcoes = {}) {
  if (opcoes.url) config.url = opcoes.url;
  if (opcoes.fetchFn) config.fetchFn = opcoes.fetchFn;
  if (opcoes.storage) config.storage = opcoes.storage;
}

function armazenamento() {
  if (config.storage) return config.storage;
  try { return typeof localStorage !== "undefined" ? localStorage : null; }
  catch { return null; } // navegador pode bloquear; aí a Freya só não lembra
}
function ler(chave) { try { return armazenamento()?.getItem(chave) ?? null; } catch { return null; } }
function gravar(chave, valor) { try { armazenamento()?.setItem(chave, valor); } catch { /* sem memória, sem travar */ } }
function apagar(chave) { try { armazenamento()?.removeItem(chave); } catch { /* idem */ } }

function idInstalacaoAnonimo() {
  // Gerado uma vez no navegador; não identifica a pessoa nem o currículo.
  // Serve só para o limite gratuito por instalação no serviço.
  let id = ler(CHAVE_INSTALACAO);
  if (!id) {
    const aleatorio = (typeof crypto !== "undefined" && crypto.randomUUID)
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
    id = "inst-" + aleatorio;
    gravar(CHAVE_INSTALACAO, id);
  }
  return id;
}

// --- Liga/desliga e aviso -------------------------------------------------
// Padrão: a Freya só funciona DEPOIS que a pessoa aceita o aviso de
// privacidade (primeiro uso). Depois disso fica ligada, até desligar.
function precisaAviso() { return ler(CHAVE_AVISO_ACEITO) !== "sim"; }
function aceitarAviso() { gravar(CHAVE_AVISO_ACEITO, "sim"); apagar(CHAVE_DESLIGADA); }
function estaLigada() { return !precisaAviso() && ler(CHAVE_DESLIGADA) !== "sim"; }
function desligar() { gravar(CHAVE_DESLIGADA, "sim"); }
function ligar() { apagar(CHAVE_DESLIGADA); } // ainda exige aviso aceito

async function chamarFreya(acao, texto) {
  if (precisaAviso())
    throw new FreyaNuvemErro("aviso-pendente",
      "Antes do primeiro uso, leia e aceite o aviso de privacidade da Freya.");
  if (!estaLigada())
    throw new FreyaNuvemErro("desligada",
      "A Freya está desligada. Ligue nas opções para usar a ajuda na nuvem.");
  if (typeof texto !== "string" || !texto.trim())
    throw new FreyaNuvemErro("texto-vazio",
      "Escreva um rascunho primeiro, mesmo simples, e a Freya melhora para você.");
  if (texto.length > MAX_TEXTO)
    throw new FreyaNuvemErro("texto-grande",
      `Esse texto é grande demais para a Freya gratuita (máximo ${MAX_TEXTO} caracteres). Envie só o campo que quer melhorar.`);

  const fetchFn = config.fetchFn || (typeof fetch !== "undefined" ? fetch : null);
  if (!fetchFn)
    throw new FreyaNuvemErro("indisponivel",
      "A Freya precisa de internet para ajudar. Seu currículo continua salvo aqui.");

  let respostaHttp;
  try {
    respostaHttp = await fetchFn(config.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        app: "nexo-curriculo",
        acao,
        texto, // só o campo clicado — ver regra no topo do arquivo
        instalacao: idInstalacaoAnonimo(),
      }),
    });
  } catch {
    throw new FreyaNuvemErro("indisponivel",
      "Não consegui falar com a Freya agora (sem internet ou serviço fora do ar). Tente de novo em instantes — seu currículo continua normal sem ela.");
  }

  const dados = await respostaHttp.json().catch(() => null);
  if (!dados?.ok) {
    if (respostaHttp.status === 429 || dados?.codigo === "limite")
      throw new FreyaNuvemErro("limite",
        dados?.mensagem || "Você já usou a Freya bastante hoje. Amanhã ela volta, sem custo.");
    throw new FreyaNuvemErro("indisponivel",
      dados?.mensagem || "A Freya gratuita atingiu o limite de hoje ou está fora do ar. Tente mais tarde — seu currículo continua normal sem ela.");
  }
  return String(dados.resposta || "").trim();
}

// --- Ações do Nexo (uma por botão; cada uma recebe só o seu campo) --------
const melhorarResumo = (texto) => chamarFreya("melhorar-resumo", texto);
const descreverExperiencia = (texto) => chamarFreya("descrever-experiencia", texto);
const gerarCarta = (texto) => chamarFreya("carta-apresentacao", texto);
const adaptarVaga = (texto) => chamarFreya("adaptar-vaga", texto);

const FreyaNuvemNexo = {
  FREYA_NUVEM_URL, MAX_TEXTO, AVISO_PRIVACIDADE, FreyaNuvemErro,
  configurar, precisaAviso, aceitarAviso, estaLigada, ligar, desligar,
  melhorarResumo, descreverExperiencia, gerarCarta, adaptarVaga,
};

if (typeof window !== "undefined") window.FreyaNuvemNexo = FreyaNuvemNexo;
if (typeof module !== "undefined" && module.exports) module.exports = FreyaNuvemNexo;
