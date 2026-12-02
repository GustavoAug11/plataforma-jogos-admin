const painelConfiguracao = document.querySelector("#configuracao");
const painelPartida = document.querySelector("#partida");
const painelResultado = document.querySelector("#resultado");
const seletorDificuldade = document.querySelector("#dificuldade");
const botaoIniciar = document.querySelector("#botao-iniciar");
const formularioPalpite = document.querySelector("#formulario-palpite");
const campoPalpite = document.querySelector("#palpite");
const mensagemOrientacao = document.querySelector("#mensagem-orientacao");
const listaHistorico = document.querySelector("#historico");
const mensagemErroGeral = document.querySelector("#mensagem-erro-geral");
const cartoesDificuldade = document.querySelectorAll("[data-dificuldade]");
const distintivoDificuldade = document.querySelector("#distintivo-dificuldade");

let intervaloAtual = { minimo: 1, maximo: 20 };
let dificuldadeAtual = "facil";

const nomesDificuldade = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil"
};

cartoesDificuldade.forEach((cartao) => {
  cartao.addEventListener("click", () => {
    dificuldadeAtual = cartao.dataset.dificuldade;
    seletorDificuldade.value = dificuldadeAtual;

    cartoesDificuldade.forEach((opcao) => {
      const selecionado = opcao === cartao;
      opcao.classList.toggle("selecionado", selecionado);
      opcao.setAttribute("aria-checked", String(selecionado));
    });
  });
});

// Exibe uma mensagem de erro geral na tela.
function exibirErro(mensagem) {
  mensagemErroGeral.textContent = mensagem;
  mensagemErroGeral.classList.remove("oculto");
}

function limparErro() {
  mensagemErroGeral.textContent = "";
  mensagemErroGeral.classList.add("oculto");
}

// Atualiza a dica visual apresentada ao aluno.
function definirOrientacao(mensagem, tipo = "informacao") {
  mensagemOrientacao.className = `mensagem-orientacao ${tipo}`;
  const texto = mensagemOrientacao.querySelector("span:last-child");
  const icone = mensagemOrientacao.querySelector(".icone-orientacao");
  if (texto) texto.textContent = mensagem;

  if (tipo === "maior") icone.textContent = "↑";
  else if (tipo === "menor") icone.textContent = "↓";
  else if (tipo === "erro") icone.textContent = "!";
  else if (tipo === "sucesso") icone.textContent = "✓";
  else icone.textContent = "💡";
}

function formatarPontuacao(valor) {
  return Number(valor).toLocaleString("pt-BR");
}

function criarCelebracao() {
  const celebracao = document.querySelector("#celebracao");
  celebracao.innerHTML = "";
  const cores = ["#2563eb", "#7c3aed", "#22c55e", "#f59e0b", "#ec4899"];

  for (let indice = 0; indice < 28; indice += 1) {
    const particula = document.createElement("span");
    particula.style.setProperty("--x", `${(indice * 37) % 100}%`);
    particula.style.setProperty("--delay", `${(indice % 7) * 0.08}s`);
    particula.style.setProperty("--cor", cores[indice % cores.length]);
    celebracao.appendChild(particula);
  }
}

// Centraliza as chamadas à API e trata respostas com erro.
async function chamarApi(endereco, opcoes = {}) {
  const resposta = await fetch(endereco, {
    ...opcoes,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(opcoes.headers || {}) }
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(dados.erro || "Não foi possível concluir a solicitação.");
  }

  return dados;
}

// Solicita ao servidor o início de uma nova partida.
botaoIniciar.addEventListener("click", async () => {
  limparErro();
  botaoIniciar.disabled = true;

  try {
    const dados = await chamarApi("/api/jogos/deducao-numerica/iniciar", {
      method: "POST",
      body: JSON.stringify({ dificuldade: seletorDificuldade.value })
    });

    intervaloAtual = dados.intervalo;
    dificuldadeAtual = dificuldadeAtual || seletorDificuldade.value;
    distintivoDificuldade.textContent = nomesDificuldade[dificuldadeAtual];
    distintivoDificuldade.className =
      `distintivo-dificuldade ${dificuldadeAtual}`;
    document.querySelector("#intervalo").textContent =
      `${intervaloAtual.minimo} a ${intervaloAtual.maximo}`;
    document.querySelector("#quantidade-tentativas").textContent = "0";
    document.querySelector("#pontuacao-atual").textContent = "1.000";
    document.querySelector("#quantidade-historico").textContent = "0 palpites";
    listaHistorico.innerHTML =
      '<li class="historico-vazio">Suas tentativas aparecerão aqui.</li>';

    campoPalpite.min = intervaloAtual.minimo;
    campoPalpite.max = intervaloAtual.maximo;
    campoPalpite.value = "";

    painelConfiguracao.classList.add("oculto");
    painelResultado.classList.add("oculto");
    painelPartida.classList.remove("oculto");

    definirOrientacao("Partida iniciada! Faça seu primeiro palpite.", "informacao");
    campoPalpite.focus();
  } catch (erro) {
    exibirErro(erro.message);
  } finally {
    botaoIniciar.disabled = false;
  }
});

// Envia o palpite e apresenta a resposta recebida do servidor.
formularioPalpite.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limparErro();

  const valorDigitado = campoPalpite.value.trim();

  if (!valorDigitado) {
    definirOrientacao(
      "Digite um número antes de enviar. Nenhum ponto foi descontado.",
      "erro"
    );
    campoPalpite.focus();
    return;
  }

  const palpite = Number(valorDigitado);

  if (!Number.isInteger(palpite) ||
      palpite < intervaloAtual.minimo ||
      palpite > intervaloAtual.maximo) {
    definirOrientacao(
      `Digite um número inteiro entre ${intervaloAtual.minimo} e ${intervaloAtual.maximo}. Nenhum ponto foi descontado.`,
      "erro"
    );
    campoPalpite.focus();
    return;
  }

  const botaoEnviar = formularioPalpite.querySelector("button");
  botaoEnviar.disabled = true;

  try {
    const dados = await chamarApi("/api/jogos/deducao-numerica/palpite", {
      method: "POST",
      body: JSON.stringify({ palpite })
    });

    document.querySelector("#quantidade-tentativas").textContent = dados.tentativas;
    document.querySelector("#pontuacao-atual").textContent =
      formatarPontuacao(dados.pontuacaoAtual);
    document.querySelector("#quantidade-historico").textContent =
      `${dados.historico.length} ${dados.historico.length === 1 ? "palpite" : "palpites"}`;

    listaHistorico.innerHTML = "";

    dados.historico.forEach((item) => {
      const elemento = document.createElement("li");
      const descricao = document.createElement("span");
      const resultado = document.createElement("strong");

      descricao.textContent = `Tentativa ${item.tentativa}: ${item.palpite}`;
      resultado.textContent =
        item.resultado === "acertou" ? "Acertou!" :
        item.resultado === "maior" ? "O secreto é maior ↑" :
        "O secreto é menor ↓";

      elemento.className = item.resultado === "acertou"
        ? "acerto"
        : item.resultado === "maior" ? "dica-maior" : "dica-menor";
      elemento.append(descricao, resultado);
      listaHistorico.appendChild(elemento);
    });

    if (dados.estado === "acertou") {
      painelPartida.classList.add("oculto");
      painelResultado.classList.remove("oculto");

      document.querySelector("#mensagem-resultado").textContent =
        `Você descobriu o número em ${dados.tentativas} ${dados.tentativas === 1 ? "tentativa" : "tentativas"}.`;
      document.querySelector("#resultado-tentativas").textContent = dados.tentativas;
      document.querySelector("#pontuacao-final").textContent =
        `${formatarPontuacao(dados.pontuacaoFinal)} pontos`;
      criarCelebracao();
    } else if (dados.dica === "maior") {
      definirOrientacao(
        "O número secreto é MAIOR que seu palpite. Tente novamente!",
        "maior"
      );
    } else {
      definirOrientacao(
        "O número secreto é MENOR que seu palpite. Tente novamente!",
        "menor"
      );
    }

    campoPalpite.value = "";
    campoPalpite.focus();
  } catch (erro) {
    definirOrientacao(erro.message, "erro");
  } finally {
    botaoEnviar.disabled = false;
  }
});

// Retorna à tela de configuração para permitir outra partida.
document.querySelector("#botao-jogar-novamente").addEventListener("click", () => {
  painelResultado.classList.add("oculto");
  painelPartida.classList.add("oculto");
  painelConfiguracao.classList.remove("oculto");
  limparErro();
});
