"use strict";

// ==========================================
// 1. ELEMENTOS DO HTML
// ==========================================

// Botões de agendamento
const botoesAgendar = document.querySelectorAll(".btn-agendar");

// Cartões das salas
const salas = document.querySelectorAll(".salas");

// Popup
const popup = document.querySelector("#popup-agendamento");

// Formulário
const formulario = document.querySelector("#form-agendamento");

// Botão fechar
const botaoFechar = document.querySelector("#fechar-popup");

// Nome da sala no popup
const nomeSalaPopup = document.querySelector("#nome-sala");

// Mensagem de erro do formulário
const mensagemErro = document.querySelector("#mensagem-erro");

// Aviso de sucesso
const toast = document.querySelector("#toast");

// Campos do formulário
const campoResponsavel = document.querySelector("#responsavel");
const campoData = document.querySelector("#data");
const campoInicio = document.querySelector("#horario-inicio");
const campoFim = document.querySelector("#horario-fim");


// ==========================================
// 2. CONSTANTES E VARIÁVEIS
// ==========================================

// Chave usada para salvar os agendamentos no navegador
const CHAVE_STORAGE = "rooms.agendamentos.v1";

// Guarda a sala selecionada
let salaSelecionada = null;

// Elemento que tinha o foco antes de abrir o popup
let elementoFocoAnterior = null;

// Temporizador do aviso de sucesso
let temporizadorToast = null;

// Guarda todos os agendamentos (carregados do localStorage)
let agendamentos = carregarAgendamentos();


// ==========================================
// 3. PERSISTÊNCIA (localStorage)
// ==========================================

function carregarAgendamentos() {
    try {
        const bruto = localStorage.getItem(CHAVE_STORAGE);

        if (!bruto) {
            return [];
        }

        const dados = JSON.parse(bruto);

        if (!Array.isArray(dados)) {
            return [];
        }

        // Mantém apenas registros com o formato esperado
        return dados.filter(agendamento => (
            agendamento &&
            typeof agendamento.sala === "string" &&
            typeof agendamento.responsavel === "string" &&
            typeof agendamento.data === "string" &&
            typeof agendamento.inicio === "string" &&
            typeof agendamento.fim === "string"
        ));

    } catch (erro) {
        console.warn("Não foi possível carregar os agendamentos salvos.", erro);
        return [];
    }
}

function salvarAgendamentos() {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(agendamentos));
        return true;
    } catch (erro) {
        console.warn("Não foi possível salvar os agendamentos.", erro);
        return false;
    }
}


// ==========================================
// 4. UTILITÁRIOS
// ==========================================

// Retorna a data de hoje no formato AAAA-MM-DD (horário local)
function dataDeHoje() {
    const hoje = new Date();

    return (
        hoje.getFullYear() + "-" +
        String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
        String(hoje.getDate()).padStart(2, "0")
    );
}

// Converte "HH:MM" em número de minutos
function horaParaMinutos(hora) {
    const [horas, minutos] = hora.split(":").map(Number);
    return horas * 60 + minutos;
}

// Gera um identificador único para o agendamento
function gerarId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }

    return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function mostrarErro(mensagem) {
    mensagemErro.textContent = mensagem;
    mensagemErro.hidden = false;
}

function limparErro() {
    mensagemErro.textContent = "";
    mensagemErro.hidden = true;
}

function mostrarToast(mensagem) {
    toast.textContent = mensagem;
    toast.hidden = false;

    clearTimeout(temporizadorToast);

    temporizadorToast = setTimeout(() => {
        toast.hidden = true;
    }, 4000);
}


// ==========================================
// 5. ABRIR / FECHAR POPUP
// ==========================================

function abrirPopup(cartaoSala) {
    // Recupera o identificador da sala
    salaSelecionada = cartaoSala.dataset.sala;

    // Recupera o nome visível da sala
    const nome = cartaoSala.querySelector("h3").textContent;

    // Mostra o nome no popup
    nomeSalaPopup.textContent = "Sala selecionada: " + nome;

    // Limpa erros anteriores
    limparErro();

    // Guarda o elemento que tinha o foco para devolvê-lo depois
    elementoFocoAnterior = document.activeElement;

    // Abre o popup
    popup.classList.add("aberto");
    popup.setAttribute("aria-hidden", "false");
    document.body.classList.add("sem-scroll");

    // Leva o foco para o primeiro campo
    campoResponsavel.focus();
}

function fecharPopup() {
    popup.classList.remove("aberto");
    popup.setAttribute("aria-hidden", "true");
    document.body.classList.remove("sem-scroll");

    formulario.reset();
    limparErro();
    salaSelecionada = null;

    // Devolve o foco ao botão que abriu o popup
    if (elementoFocoAnterior && typeof elementoFocoAnterior.focus === "function") {
        elementoFocoAnterior.focus();
    }
}

botoesAgendar.forEach(botao => {
    botao.addEventListener("click", () => {
        abrirPopup(botao.closest(".salas"));
    });
});

botaoFechar.addEventListener("click", fecharPopup);

// Fecha ao clicar fora do conteúdo (no fundo escuro)
popup.addEventListener("click", evento => {
    if (evento.target === popup) {
        fecharPopup();
    }
});

// Fecha com ESC e mantém o foco preso dentro do popup
popup.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        evento.preventDefault();
        fecharPopup();
        return;
    }

    if (evento.key !== "Tab") {
        return;
    }

    const focaveis = Array.from(
        popup.querySelectorAll("button, input, select, textarea, a[href]")
    ).filter(elemento => !elemento.disabled && elemento.offsetParent !== null);

    if (focaveis.length === 0) {
        return;
    }

    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];

    if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
    }
});


// ==========================================
// 6. CADASTRAR AGENDAMENTO
// ==========================================

formulario.addEventListener("submit", evento => {
    // Impede o recarregamento da página
    evento.preventDefault();

    limparErro();

    // Verifica se existe uma sala selecionada
    if (!salaSelecionada) {
        mostrarErro("Selecione uma sala!");
        return;
    }

    // Recupera os valores preenchidos
    const responsavel = campoResponsavel.value.trim();
    const data = campoData.value;
    const inicio = campoInicio.value;
    const fim = campoFim.value;

    // Verifica campos vazios
    if (!responsavel || !data || !inicio || !fim) {
        mostrarErro("Preencha todos os campos!");
        return;
    }

    // Verifica se a data não está no passado
    if (data < dataDeHoje()) {
        mostrarErro("Não é possível agendar uma data passada!");
        return;
    }

    // Verifica se o horário final é maior que o inicial
    if (horaParaMinutos(inicio) >= horaParaMinutos(fim)) {
        mostrarErro("O horário final deve ser maior que o inicial!");
        return;
    }

    // Verifica conflitos de horários na mesma sala e data
    const conflito = agendamentos.some(agendamento => {
        if (
            agendamento.sala !== salaSelecionada ||
            agendamento.data !== data
        ) {
            return false;
        }

        return (
            horaParaMinutos(inicio) < horaParaMinutos(agendamento.fim) &&
            horaParaMinutos(fim) > horaParaMinutos(agendamento.inicio)
        );
    });

    if (conflito) {
        mostrarErro("Esta sala já possui agendamento nesse horário!");
        return;
    }

    // Cria o novo agendamento
    const novoAgendamento = {
        id: gerarId(),
        sala: salaSelecionada,
        responsavel: responsavel,
        data: data,
        inicio: inicio,
        fim: fim
    };

    agendamentos.push(novoAgendamento);

    // Persiste no navegador (se falhar, seguimos apenas em memória)
    const salvou = salvarAgendamentos();

    // Atualiza os status das salas
    atualizarStatusSalas();

    // Fecha o popup (também limpa o formulário)
    fecharPopup();

    // Mensagem de confirmação
    if (salvou) {
        mostrarToast("Agendamento realizado com sucesso!");
    } else {
        mostrarToast("Agendamento feito, mas não foi possível salvá-lo no navegador.");
    }
});


// ==========================================
// 7. ATUALIZAR STATUS DAS SALAS
// ==========================================

function atualizarStatusSalas() {
    const dataHoje = dataDeHoje();
    const agora = new Date();
    const horarioAtual = agora.getHours() * 60 + agora.getMinutes();

    // Percorre todas as salas
    salas.forEach(cartao => {
        const nomeSala = cartao.dataset.sala;

        // Procura um agendamento vigente agora
        const possuiAgendamento = agendamentos.some(agendamento => {
            if (agendamento.sala !== nomeSala || agendamento.data !== dataHoje) {
                return false;
            }

            return (
                horarioAtual >= horaParaMinutos(agendamento.inicio) &&
                horarioAtual < horaParaMinutos(agendamento.fim)
            );
        });

        // Localiza o indicador de status
        const status = cartao.querySelector(".status-sala");

        // Atualiza o indicador
        if (possuiAgendamento) {
            status.textContent = "🔴 Ocupada";
            status.classList.remove("disponivel");
            status.classList.add("ocupada");
        } else {
            status.textContent = "🟢 Disponível";
            status.classList.remove("ocupada");
            status.classList.add("disponivel");
        }
    });
}


// ==========================================
// 8. INICIALIZAÇÃO
// ==========================================

// Impede a escolha de datas passadas no seletor nativo
campoData.min = dataDeHoje();

// Atualiza os indicadores quando abrir a página
atualizarStatusSalas();

// Atualiza os indicadores a cada minuto
setInterval(atualizarStatusSalas, 60000);

// Atualiza ao voltar para a aba
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        atualizarStatusSalas();
    }
});

// Mantém as abas sincronizadas quando um agendamento é alterado em outra aba
window.addEventListener("storage", evento => {
    // evento.key é null quando o localStorage é limpo por completo
    if (evento.key === CHAVE_STORAGE || evento.key === null) {
        agendamentos = carregarAgendamentos();
        atualizarStatusSalas();
    }
});
