const telaLogin = document.getElementById("tela-login");
const telaPainel = document.getElementById("tela-painel");
const formLogin = document.getElementById("form-login");
const inputIdentificador = document.getElementById("identificador");
const inputSenha = document.getElementById("senha");
const botaoEntrar = document.getElementById("botao-entrar");
const botaoAlternarSenha = document.getElementById("alternar-senha");
const msgErro = document.getElementById("mensagem-erro");
const estadoLogin = document.getElementById("estado-login");

const elUsuarioNome = document.getElementById("titulo-boas-vindas");
const elUsuarioInfo = document.getElementById("usuario-info");
const elUsuarioInicial = document.getElementById("usuario-inicial");
const painelProfessor = document.getElementById("visao-admin");
const navAluno = document.getElementById("nav-aluno");
const navProfessor = document.getElementById("nav-professor");
const btnSair = document.getElementById("btn-sair");
const listaJogosAluno = document.getElementById("lista-jogos-aluno");
const mensagemJogos = document.getElementById("mensagem-jogos");
const tituloRecomendado = document.getElementById("titulo-recomendado");
const descricaoRecomendado = document.getElementById("descricao-recomendado");
const linkRecomendado = document.getElementById("link-recomendado");
const mensagemAdmin = document.getElementById("mensagem-admin");
const listaJogosProfessor = document.getElementById("lista-jogos-professor");
const quantidadeJogosProfessor = document.getElementById("quantidade-jogos-professor");
const mensagemJogosProfessor = document.getElementById("mensagem-jogos-professor");

function exibirErro(mensagem) {
    msgErro.textContent = mensagem;
    msgErro.classList.remove("oculto");
}

function limparErro() {
    msgErro.textContent = "";
    msgErro.classList.add("oculto");
}

async function lerResposta(resposta) {
    return resposta.json().catch(() => ({}));
}

async function realizarLogin(identificador, senha) {
    limparErro();
    estadoLogin.textContent = "";
    botaoEntrar.disabled = true;
    botaoEntrar.querySelector("span").textContent = "Entrando...";

    try {
        const resposta = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ identificador, senha })
        });
        const dados = await lerResposta(resposta);

        if (!resposta.ok) {
            exibirErro(dados.erro || "Não foi possível entrar. Confira seus dados e tente novamente.");
            return;
        }

        if (!dados.usuario) {
            exibirErro("O servidor não retornou os dados da sua conta. Tente novamente.");
            return;
        }

        mostrarInicio(dados.usuario);
    } catch (erro) {
        exibirErro("Não foi possível conectar à plataforma. Verifique sua conexão e tente novamente.");
    } finally {
        botaoEntrar.disabled = false;
        botaoEntrar.querySelector("span").textContent = "Entrar na plataforma";
    }
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto) elemento.textContent = texto;
    return elemento;
}

function obterRotaLocal(rota) {
    if (typeof rota !== "string" || !rota.startsWith("/") || rota.startsWith("//")) {
        return null;
    }

    const destino = new URL(rota, window.location.origin);
    return destino.origin === window.location.origin ? destino.pathname + destino.search + destino.hash : null;
}

function criarCartaoJogo(jogo, indice) {
    const cartao = criarElemento("article", `cartao-atividade atividade-cor-${indice % 3}`);
    const icone = criarElemento("span", "icone-atividade", indice % 2 === 0 ? "✦" : "◎");
    icone.setAttribute("aria-hidden", "true");

    const conteudo = criarElemento("div", "conteudo-atividade");
    conteudo.appendChild(criarElemento("span", "etiqueta-cartao", "DESAFIO"));
    conteudo.appendChild(criarElemento("h3", "", jogo.titulo));
    conteudo.appendChild(criarElemento("p", "", jogo.descricao));
    if (jogo.faixaEtariaRecomendada) {
        conteudo.appendChild(criarElemento("span", "meta-atividade", `Indicado: ${jogo.faixaEtariaRecomendada}`));
    }

    const rota = obterRotaLocal(jogo.rota);
    let acao;
    if (rota) {
        acao = criarElemento("a", "botao-atividade", "Jogar agora");
        acao.href = rota;
        acao.setAttribute("aria-label", `Jogar ${jogo.titulo}`);
    } else {
        acao = criarElemento("span", "atividade-indisponivel", "Indisponível");
    }

    cartao.append(icone, conteudo, acao);
    return cartao;
}

function criarCartaoTeste(jogo, indice) {
    const cartao = criarElemento("article", `cartao-teste-jogo teste-cor-${indice % 3}`);
    const topo = criarElemento("div", "topo-cartao-teste");
    const titulo = criarElemento("h3", "", jogo.titulo);
    const status = criarElemento(
        "span",
        `status-jogo-teste ${jogo.ativo ? "jogo-ativo" : "jogo-inativo"}`,
        jogo.ativo ? "ATIVO" : "INATIVO"
    );
    topo.append(titulo, status);

    const descricao = criarElemento(
        "p",
        "descricao-cartao-teste",
        jogo.descricao || "Sem descrição cadastrada."
    );
    const rota = obterRotaLocal(jogo.rota);
    let acao;
    if (rota) {
        acao = criarElemento("a", "botao-testar-jogo", "Testar jogo");
        acao.href = rota;
        acao.setAttribute("aria-label", `Testar ${jogo.titulo}`);
    } else {
        acao = criarElemento("span", "rota-jogo-indisponivel", "Rota não disponível");
    }

    cartao.append(topo, descricao, acao);
    return cartao;
}

async function carregarCatalogo() {
    listaJogosAluno.replaceChildren();
    mensagemJogos.textContent = "Carregando atividades...";
    mensagemJogos.classList.remove("oculto");

    try {
        const resposta = await fetch("/api/jogos", { credentials: "same-origin" });
        const dados = await lerResposta(resposta);
        if (!resposta.ok) {
            throw new Error(dados.erro || "Não foi possível carregar as atividades.");
        }

        const jogos = Array.isArray(dados.jogos) ? dados.jogos : [];
        mensagemJogos.classList.add("oculto");

        if (jogos.length === 0) {
            mensagemJogos.textContent = "Ainda não há jogos disponíveis. Volte em breve para conferir as novidades!";
            mensagemJogos.classList.remove("oculto");
            tituloRecomendado.textContent = "O jogo está em preparação";
            descricaoRecomendado.textContent = "Volte em breve para tentar descobrir o número secreto.";
            linkRecomendado.classList.add("oculto");
            return;
        }

        jogos.forEach((jogo, indice) => {
            listaJogosAluno.appendChild(criarCartaoJogo(jogo, indice));
        });

        const primeiroJogo = jogos[0];
        tituloRecomendado.textContent = primeiroJogo.titulo;
        descricaoRecomendado.textContent = primeiroJogo.descricao;
        const rota = obterRotaLocal(primeiroJogo.rota);
        if (rota) {
            linkRecomendado.href = rota;
            linkRecomendado.classList.remove("oculto");
        } else {
            linkRecomendado.classList.add("oculto");
        }
    } catch (erro) {
        mensagemJogos.textContent = `${erro.message} Atualize a página para tentar novamente.`;
        mensagemJogos.classList.remove("oculto");
        tituloRecomendado.textContent = "Jogo temporariamente indisponível";
        descricaoRecomendado.textContent = "Não foi possível carregar o jogo agora.";
        linkRecomendado.classList.add("oculto");
    }
}

function mostrarInicio(usuario) {
    telaLogin.classList.add("oculto");
    telaPainel.classList.remove("oculto");
    const ehProfessor = usuario.perfil === "PROFESSOR" || usuario.perfil === "ADMIN";
    telaPainel.classList.toggle("perfil-professor", ehProfessor);
    painelProfessor.classList.toggle("oculto", !ehProfessor);
    navAluno.classList.toggle("oculto", ehProfessor);
    navProfessor.classList.toggle("oculto", !ehProfessor);
    elUsuarioNome.replaceChildren(
        document.createTextNode(`Olá, ${usuario.nome}! `),
        Object.assign(document.createElement("span"), {
            className: "emoji-ola",
            textContent: "👋",
            ariaHidden: "true"
        })
    );
    elUsuarioInicial.textContent = (usuario.nome || "A").trim().charAt(0).toUpperCase();

    if (ehProfessor) {
        document.getElementById("info-admin-professor").textContent =
            `Olá, ${usuario.nome}. Gerencie o catálogo de jogos e acompanhe os resultados da sua turma.`;
        carregarResumoAdmin();
    } else {
        const dadosAluno = [usuario.turma, usuario.faixaEtaria].filter(Boolean).join(" · ");
        elUsuarioInfo.textContent = dadosAluno || "Pronto para jogar?";
        carregarCatalogo();
    }
}

async function carregarResumoAdmin() {
    mensagemAdmin.textContent = "";
    mensagemAdmin.classList.add("oculto");

    try {
        const [respostaJogos, respostaPontuacoes] = await Promise.all([
            fetch("/api/admin/jogos", { credentials: "same-origin" }),
            fetch("/api/jogos/deducao-numerica/pontuacoes", { credentials: "same-origin" })
        ]);
        const [dadosJogos, dadosPontuacoes] = await Promise.all([
            lerResposta(respostaJogos),
            lerResposta(respostaPontuacoes)
        ]);

        if (!respostaJogos.ok) {
            throw new Error(dadosJogos.erro || "Não foi possível carregar o catálogo de jogos.");
        }
        if (!respostaPontuacoes.ok) {
            throw new Error(dadosPontuacoes.erro || "Não foi possível carregar as pontuações.");
        }

        const jogos = Array.isArray(dadosJogos.jogos) ? dadosJogos.jogos : [];
        const pontuacoes = Array.isArray(dadosPontuacoes.pontuacoes)
            ? dadosPontuacoes.pontuacoes
            : [];
        document.getElementById("total-jogos-admin").textContent = jogos.length;
        document.getElementById("jogos-ativos-admin").textContent =
            jogos.filter((jogo) => jogo.ativo).length;
        document.getElementById("total-pontuacoes-admin").textContent = pontuacoes.length;
        listaJogosProfessor.replaceChildren();
        quantidadeJogosProfessor.textContent =
            `${jogos.length} ${jogos.length === 1 ? "jogo" : "jogos"}`;
        mensagemJogosProfessor.classList.add("oculto");

        if (jogos.length === 0) {
            mensagemJogosProfessor.textContent = "Ainda não há jogos cadastrados para testar.";
            mensagemJogosProfessor.classList.remove("oculto");
        } else {
            jogos.forEach((jogo, indice) => {
                listaJogosProfessor.appendChild(criarCartaoTeste(jogo, indice));
            });
        }
    } catch (erro) {
        mensagemAdmin.textContent = `${erro.message} Use o painel de administração para tentar novamente.`;
        mensagemAdmin.classList.remove("oculto");
    }
}

async function encerrarSessao() {
    btnSair.disabled = true;
    try {
        const resposta = await fetch("/api/logout", {
            method: "POST",
            credentials: "same-origin"
        });
        if (!resposta.ok) {
            throw new Error("Não foi possível encerrar sua sessão. Tente novamente.");
        }

        formLogin.reset();
        inputSenha.type = "password";
        botaoAlternarSenha.textContent = "Mostrar";
        botaoAlternarSenha.setAttribute("aria-label", "Mostrar senha");
        botaoAlternarSenha.setAttribute("aria-pressed", "false");
        limparErro();
        telaPainel.classList.remove("perfil-professor");
        telaPainel.classList.add("oculto");
        telaLogin.classList.remove("oculto");
        inputIdentificador.focus();
    } catch (erro) {
        mensagemJogos.textContent = erro.message;
        mensagemJogos.classList.remove("oculto");
    } finally {
        btnSair.disabled = false;
    }
}

formLogin.addEventListener("submit", (event) => {
    event.preventDefault();
    realizarLogin(inputIdentificador.value.trim(), inputSenha.value);
});

botaoAlternarSenha.addEventListener("click", () => {
    const mostrar = inputSenha.type === "password";
    inputSenha.type = mostrar ? "text" : "password";
    botaoAlternarSenha.textContent = mostrar ? "Ocultar" : "Mostrar";
    botaoAlternarSenha.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
    botaoAlternarSenha.setAttribute("aria-pressed", String(mostrar));
});

btnSair.addEventListener("click", encerrarSessao);

document.querySelectorAll(".item-navegacao").forEach((item) => {
    item.addEventListener("click", () => {
        document.querySelectorAll(".item-navegacao").forEach((opcao) => opcao.classList.remove("ativo"));
        item.classList.add("ativo");
    });
});

window.addEventListener("DOMContentLoaded", async () => {
    estadoLogin.textContent = "Verificando sua sessão...";
    try {
        const resposta = await fetch("/api/me", { credentials: "same-origin" });
        if (resposta.ok) {
            const dados = await lerResposta(resposta);
            if (dados.usuario) mostrarInicio(dados.usuario);
        }
    } catch (erro) {
        exibirErro("Não foi possível verificar sua sessão. Você ainda pode tentar entrar.");
    } finally {
        estadoLogin.textContent = "";
    }
});
