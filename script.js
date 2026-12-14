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
const campoTelefone = document.querySelector("#telefone");
const campoEmail = document.querySelector("#email");
const campoData = document.querySelector("#data");
const campoInicio = document.querySelector("#horario-inicio");
const campoFim = document.querySelector("#horario-fim");

// Menu lateral
const botaoMenu = document.querySelector("#menu-flut");
const menuLateral = document.querySelector("#menu-lateral");
const botaoFecharMenu = document.querySelector("#fechar-menu");
const menuOverlay = document.querySelector("#menu-overlay");

// Confirmação do agendamento (e geração do PDF)
const modalConfirmacao = document.querySelector("#modal-confirmacao");
const campoConfirmaResponsavel = document.querySelector("#confirma-responsavel");
const campoConfirmaTelefone = document.querySelector("#confirma-telefone");
const campoConfirmaEmail = document.querySelector("#confirma-email");
const campoConfirmaSala = document.querySelector("#confirma-sala");
const campoConfirmaData = document.querySelector("#confirma-data");
const campoConfirmaHorario = document.querySelector("#confirma-horario");
const campoConfirmaProtocolo = document.querySelector("#confirma-protocolo");
const avisoConfirmacao = document.querySelector("#confirma-aviso");
const botaoBaixarPdf = document.querySelector("#baixar-pdf");
const botaoFecharConfirmacao = document.querySelector("#fechar-confirmacao");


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

// Guarda o último agendamento confirmado (usado para gerar o PDF)
let ultimoAgendamento = null;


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

// Converte "AAAA-MM-DD" em "DD/MM/AAAA"
function formatarDataBR(dataISO) {
    if (!dataISO) {
        return "";
    }

    const partes = dataISO.split("-");

    if (partes.length !== 3) {
        return dataISO;
    }

    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// Valida o e-mail exigindo "@" e domínio terminado em ".com"
// (aceita também sufixos como ".com.br")
function emailValido(email) {
    const valor = String(email).trim().toLowerCase();

    if (!valor.includes("@") || !valor.includes(".com")) {
        return false;
    }

    return /^[^\s@]+@[^\s@]+\.com(\.[a-z]{2,})?$/.test(valor);
}

// Retorna o nome visível da sala a partir do identificador salvo
function nomeSalaExibicao(identificador) {
    const cartao = document.querySelector(
        '.salas[data-sala="' + identificador + '"]'
    );
    const titulo = cartao ? cartao.querySelector("h3") : null;

    if (titulo) {
        return titulo.textContent.trim();
    }

    return "Sala " + identificador;
}

// Gera um protocolo curto e legível a partir do id do agendamento
function gerarProtocolo(agendamento) {
    if (!agendamento || !agendamento.id) {
        return "—";
    }

    return String(agendamento.id).replace(/-/g, "").slice(0, 8).toUpperCase();
}

// Evita que dados digitados sejam interpretados como HTML
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[caractere]));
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
// 5. MENU LATERAL
// ==========================================

function abrirMenu() {
    if (!menuLateral || !menuOverlay) {
        return;
    }

    menuLateral.classList.add("ativo");
    menuOverlay.classList.add("ativo");
    menuOverlay.setAttribute("aria-hidden", "false");
    botaoMenu.setAttribute("aria-expanded", "true");
    botaoFecharMenu.focus();
}

function fecharMenu() {
    if (!menuLateral || !menuOverlay) {
        return;
    }

    menuLateral.classList.remove("ativo");
    menuOverlay.classList.remove("ativo");
    menuOverlay.setAttribute("aria-hidden", "true");
    botaoMenu.setAttribute("aria-expanded", "false");
}

function alternarMenu() {
    if (menuLateral.classList.contains("ativo")) {
        fecharMenu();
    } else {
        abrirMenu();
    }
}

botaoMenu.addEventListener("click", alternarMenu);
botaoFecharMenu.addEventListener("click", fecharMenu);
menuOverlay.addEventListener("click", fecharMenu);

// Fecha o menu ao escolher um link
menuLateral.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", fecharMenu);
});

// Fecha o menu com ESC
document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && menuLateral.classList.contains("ativo")) {
        fecharMenu();
    }
});


// ==========================================
// 6. ABRIR / FECHAR POPUP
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
// 7. CADASTRAR AGENDAMENTO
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
    const telefone = campoTelefone.value.trim();
    const email = campoEmail.value.trim();
    const data = campoData.value;
    const inicio = campoInicio.value;
    const fim = campoFim.value;

    // Verifica campos vazios
    if (!responsavel || !telefone || !email || !data || !inicio || !fim) {
        mostrarErro("Preencha todos os campos!");
        return;
    }

    // Verifica se o e-mail possui "@" e ".com"
    if (!emailValido(email)) {
        mostrarErro("Informe um e-mail válido, contendo @ e .com!");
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
        telefone: telefone,
        email: email,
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

    // Mostra a confirmação e libera o comprovante em PDF
    ultimoAgendamento = novoAgendamento;
    mostrarConfirmacao(novoAgendamento, salvou);
});


// ==========================================
// 8. CONFIRMAÇÃO E COMPROVANTE EM PDF
// ==========================================

function mostrarConfirmacao(agendamento, salvou) {
    if (!modalConfirmacao) {
        return;
    }

    campoConfirmaResponsavel.textContent = agendamento.responsavel;
    campoConfirmaTelefone.textContent = agendamento.telefone || "—";
    campoConfirmaEmail.textContent = agendamento.email || "—";
    campoConfirmaSala.textContent = nomeSalaExibicao(agendamento.sala);
    campoConfirmaData.textContent = formatarDataBR(agendamento.data);
    campoConfirmaHorario.textContent = agendamento.inicio + " às " + agendamento.fim;
    campoConfirmaProtocolo.textContent = gerarProtocolo(agendamento);

    if (avisoConfirmacao) {
        if (salvou === false) {
            avisoConfirmacao.textContent =
                "Agendamento feito, mas não foi possível salvá-lo neste navegador.";
            avisoConfirmacao.hidden = false;
        } else {
            avisoConfirmacao.textContent = "";
            avisoConfirmacao.hidden = true;
        }
    }

    modalConfirmacao.classList.add("aberto");
    modalConfirmacao.setAttribute("aria-hidden", "false");
    document.body.classList.add("sem-scroll");

    botaoBaixarPdf.focus();
}

function fecharConfirmacaoModal() {
    if (!modalConfirmacao) {
        return;
    }

    const salaFechada = ultimoAgendamento ? ultimoAgendamento.sala : null;

    modalConfirmacao.classList.remove("aberto");
    modalConfirmacao.setAttribute("aria-hidden", "true");
    document.body.classList.remove("sem-scroll");
    ultimoAgendamento = null;

    // Devolve o foco ao botão "Agendar" da sala confirmada
    if (salaFechada) {
        const botaoDaSala = document.querySelector(
            '.salas[data-sala="' + salaFechada + '"] .btn-agendar'
        );

        if (botaoDaSala) {
            botaoDaSala.focus();
        }
    }
}

function baixarComprovantePDF() {
    if (!ultimoAgendamento) {
        alert("Não encontramos os dados do agendamento.");
        return;
    }

    const agendamento = ultimoAgendamento;
    const nomeSala = nomeSalaExibicao(agendamento.sala);
    const dataFormatada = formatarDataBR(agendamento.data);
    const protocolo = gerarProtocolo(agendamento);
    const emitidoEm = new Date().toLocaleString("pt-BR");

    // Abre uma nova janela para impressão / "Salvar como PDF"
    const janela = window.open("", "_blank");

    if (!janela) {
        alert("O navegador bloqueou a janela. Permita pop-ups para gerar o comprovante.");
        return;
    }

    janela.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">

            <title>Comprovante de Agendamento</title>

            <style>
                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, Helvetica, sans-serif;
                    padding: 40px;
                    color: #3f3535;
                    background: #f7f2f2;
                }

                .comprovante {
                    max-width: 650px;
                    margin: auto;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .cabecalho {
                    background: linear-gradient(135deg, #5f5959, #463f3f);
                    color: white;
                    text-align: center;
                    padding: 25px;
                }

                .cabecalho h1 {
                    margin: 0 0 6px;
                    font-size: 22px;
                    letter-spacing: 1px;
                }

                .cabecalho p {
                    margin: 0;
                    opacity: 0.85;
                }

                .conteudo {
                    padding: 30px;
                }

                h2 {
                    margin-top: 0;
                    color: #463f3f;
                }

                .campo {
                    padding: 12px 0;
                    border-bottom: 1px solid #eee;
                }

                .campo strong {
                    display: inline-block;
                    width: 120px;
                    color: #5f5959;
                }

                .status {
                    margin-top: 25px;
                    padding: 15px;
                    text-align: center;
                    background: #e6f5eb;
                    color: #247443;
                    font-weight: bold;
                    border-radius: 8px;
                }

                .rodape {
                    text-align: center;
                    color: #777;
                    font-size: 12px;
                    padding: 20px;
                }

                @media print {
                    body {
                        padding: 0;
                        background: white;
                    }
                }
            </style>
        </head>

        <body>

            <div class="comprovante">

                <div class="cabecalho">
                    <h1>COMPROVANTE DE AGENDAMENTO</h1>
                    <p>Rooms - Agendamento de Reuniões</p>
                </div>

                <div class="conteudo">

                    <h2>Dados do agendamento</h2>

                    <div class="campo">
                        <strong>Protocolo:</strong>
                        ${escaparHTML(protocolo)}
                    </div>

                    <div class="campo">
                        <strong>Responsável:</strong>
                        ${escaparHTML(agendamento.responsavel)}
                    </div>

                    <div class="campo">
                        <strong>Telefone:</strong>
                        ${escaparHTML(agendamento.telefone || "—")}
                    </div>

                    <div class="campo">
                        <strong>E-mail:</strong>
                        ${escaparHTML(agendamento.email || "—")}
                    </div>

                    <div class="campo">
                        <strong>Sala:</strong>
                        ${escaparHTML(nomeSala)}
                    </div>

                    <div class="campo">
                        <strong>Data:</strong>
                        ${escaparHTML(dataFormatada)}
                    </div>

                    <div class="campo">
                        <strong>Horário:</strong>
                        ${escaparHTML(agendamento.inicio)} às ${escaparHTML(agendamento.fim)}
                    </div>

                    <div class="status">
                        AGENDAMENTO CONFIRMADO
                    </div>

                </div>

                <div class="rodape">
                    Comprovante gerado pelo Rooms em ${escaparHTML(emitidoEm)}.
                </div>

            </div>

        </body>
        </html>
    `);

    janela.document.close();
    janela.focus();

    // Abre a opção de impressão.
    // Escolha "Salvar como PDF" no destino da impressão.
    janela.print();
}

botaoBaixarPdf.addEventListener("click", baixarComprovantePDF);
botaoFecharConfirmacao.addEventListener("click", fecharConfirmacaoModal);

// Fecha ao clicar no fundo escuro
modalConfirmacao.addEventListener("click", evento => {
    if (evento.target === modalConfirmacao) {
        fecharConfirmacaoModal();
    }
});

// Fecha com ESC e mantém o foco preso dentro do modal
modalConfirmacao.addEventListener("keydown", evento => {
    if (evento.key === "Escape") {
        evento.preventDefault();
        fecharConfirmacaoModal();
        return;
    }

    if (evento.key !== "Tab") {
        return;
    }

    const focaveis = Array.from(
        modalConfirmacao.querySelectorAll("button, input, a[href]")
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
// 9. ATUALIZAR STATUS DAS SALAS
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
// 10. INICIALIZAÇÃO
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
