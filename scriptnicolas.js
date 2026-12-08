// ============================================================
// PROJETO: SISTEMA DE RESERVA DE SALAS
// ============================================================
//
// FUNCIONALIDADES:
// 1. Três salas com capacidade de 10 lugares.
// 2. Agendamento de hoje até três meses à frente.
// 3. Quatro horários disponíveis.
// 4. Intervalo de limpeza entre 12h e 14h.
// 5. Controle independente por sala, data e horário.
// 6. Bloqueio de horários lotados.
// 7. Prevenção de reservas duplicadas.
// 8. Armazenamento no localStorage.
// 9. Card de confirmação.
// 10. Geração de comprovante em PDF.
//
// IMPORTANTE:
// localStorage armazena dados somente neste navegador.
// Para compartilhar reservas entre usuários, precisaremos
// posteriormente integrar Spring Boot e MySQL.
//
// ============================================================



// ============================================================
// 1. CONFIGURAÇÃO DAS SALAS
// ============================================================

let salas = {

    "101": {
        numero: "101",
        capacidade: 10,
        lugares: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        nomeGrupo: "escolha-101",
        idOpcoes: "opcoes-101",
        idMensagem: "mensagem-101",
        idStatus: "status-101",
        idQtd: "qtd-101",
        idBotao: "btn-vitrine-101"
    },

    "102": {
        numero: "102",
        capacidade: 10,
        lugares: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        nomeGrupo: "escolha-102",
        idOpcoes: "opcoes-102",
        idMensagem: "mensagem-102",
        idStatus: "status-102",
        idQtd: "qtd-102",
        idBotao: "btn-vitrine-102"
    },

    "103": {
        numero: "103",
        capacidade: 10,
        lugares: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        nomeGrupo: "escolha-103",
        idOpcoes: "opcoes-103",
        idMensagem: "mensagem-103",
        idStatus: "status-103",
        idQtd: "qtd-103",
        idBotao: "btn-vitrine-103"
    }

};


// ============================================================
// 2. COMPATIBILIDADE COM OS BOTÕES DO HTML
// ============================================================
//
// Seu HTML utiliza estas variáveis nos onclick.
// Por isso, mantemos os nomes para não quebrar os botões.

let listasDisponiveis101 = salas["101"].lugares;
let listasDisponiveis102 = salas["102"].lugares;
let listasDisponiveis103 = salas["103"].lugares;



// ============================================================
// 3. HORÁRIOS DISPONÍVEIS
// ============================================================

let horariosDisponiveis = [

    {
        valor: "08:00-10:00",
        texto: "08:00 às 10:00"
    },

    {
        valor: "10:00-12:00",
        texto: "10:00 às 12:00"
    },

    {
        valor: "14:00-16:00",
        texto: "14:00 às 16:00"
    },

    {
        valor: "16:00-18:00",
        texto: "16:00 às 18:00"
    }

];



// ============================================================
// 4. ARMAZENAMENTO DAS RESERVAS
// ============================================================

const CHAVE_RESERVAS = "reservasSistemaSalas";

let reservasRealizadas = [];

try {

    let reservasSalvas = localStorage.getItem(CHAVE_RESERVAS);

    if (reservasSalvas) {

        reservasRealizadas = JSON.parse(reservasSalvas);

        if (!Array.isArray(reservasRealizadas)) {
            reservasRealizadas = [];
        }

    }

} catch (erro) {

    console.error("Erro ao recuperar reservas:", erro);

    reservasRealizadas = [];

}


// Histórico reservado para futuras funcionalidades.
let historicoDeReservas = [];


// Guarda a sala atualmente selecionada.
let salaSelecionada = null;


// Guarda a última reserva confirmada.
// Será utilizada para gerar o PDF.
let ultimaReservaConfirmada = null;



// ============================================================
// 5. ELEMENTOS DO CALENDÁRIO
// ============================================================

let seletorDeMes = document.getElementById("mes-reserva");

let seletorDeDia = document.getElementById("data-reserva");

let seletorDeHora = document.getElementById("hora-reserva");



// ============================================================
// 6. SALVAR RESERVAS
// ============================================================

function salvarReservas() {

    try {

        localStorage.setItem(
            CHAVE_RESERVAS,
            JSON.stringify(reservasRealizadas)
        );

        return true;

    } catch (erro) {

        console.error("Erro ao salvar reservas:", erro);

        alert("Não foi possível salvar a reserva neste navegador.");

        return false;

    }

}



// ============================================================
// 7. DESENHAR LUGARES
// ============================================================

function desenharLugares(listaDaSala, idConteinerHTML, nomeGrupo) {

    let conteiner = document.getElementById(idConteinerHTML);

    if (!conteiner) {

        console.error("Container não encontrado:", idConteinerHTML);

        return;

    }

    conteiner.innerHTML = "";


    if (listaDaSala.length === 0) {

        conteiner.innerText = "Nenhum lugar disponível neste horário.";

        return;

    }


    listaDaSala.forEach(function(numeroDoLugar) {

        let label = document.createElement("label");

        label.className = "opcao-item";


        let radio = document.createElement("input");

        radio.type = "radio";

        radio.name = nomeGrupo;

        radio.value = numeroDoLugar;


        label.appendChild(radio);

        label.appendChild(
            document.createTextNode(" Lugar " + numeroDoLugar)
        );


        conteiner.appendChild(label);

    });

}



// ============================================================
// 8. CONTAR RESERVAS
// ============================================================

function contarReservas(numeroSala, data, horario) {

    let reservasEncontradas = reservasRealizadas.filter(
        function(reserva) {

            return (

                reserva.sala === numeroSala &&

                reserva.data === data &&

                reserva.hora === horario

            );

        }
    );

    return reservasEncontradas.length;

}



// ============================================================
// 9. OBTER LUGARES DISPONÍVEIS
// ============================================================

function obterLugaresDisponiveis(numeroSala, data, horario) {

    let sala = salas[numeroSala];

    if (!sala) {

        return [];

    }


    let reservasDoHorario = reservasRealizadas.filter(
        function(reserva) {

            return (

                reserva.sala === numeroSala &&

                reserva.data === data &&

                reserva.hora === horario

            );

        }
    );


    let lugaresOcupados = reservasDoHorario.map(
        function(reserva) {

            return Number(reserva.lugar);

        }
    );


    let lugaresLivres = sala.lugares.filter(
        function(numeroDoLugar) {

            return !lugaresOcupados.includes(numeroDoLugar);

        }
    );


    return lugaresLivres;

}



// ============================================================
// 10. ATUALIZAR LUGARES DA SALA
// ============================================================


function atualizarLugaresDaSala() {

    if (!salaSelecionada) {
        return;
    }

    let sala = salas[salaSelecionada];

    let data = seletorDeDia.value;
    let horario = seletorDeHora.value;

    // Se ainda não selecionou data e horário,
    // não mostramos uma quantidade enganosa.
    if (data === "" || horario === "") {

        let conteiner = document.getElementById(sala.idOpcoes);

        if (conteiner) {
            conteiner.innerText = "Selecione uma data e um horário.";
        }

        let badge = document.getElementById(sala.idStatus);
        let qtdTexto = document.getElementById(sala.idQtd);

        if (badge) {
            badge.innerText = "Consulte os horários";
            badge.classList.remove("disponivel", "lotada");
        }

        if (qtdTexto) {
            qtdTexto.innerText = "—";
        }

        return;
    }

    let lugaresLivres = obterLugaresDisponiveis(
        salaSelecionada,
        data,
        horario
    );

    desenharLugares(
        lugaresLivres,
        sala.idOpcoes,
        sala.nomeGrupo
    );

    atualizarStatusVitrine(
        lugaresLivres,
        sala.idStatus,
        sala.idQtd,
        sala.idBotao
    );
}




// ============================================================
// 11. ABRIR AGENDAMENTO
// ============================================================

function agendar(idSala) {

    let todasAsSalas = document.querySelectorAll(".conteudo-sala");


    todasAsSalas.forEach(function(sala) {

        sala.style.display = "none";

    });


    let conteudoEscolhido = document.getElementById(idSala);

    if (!conteudoEscolhido) {

        console.error("Sala não encontrada:", idSala);

        return;

    }


    conteudoEscolhido.style.display = "block";


    // Exemplo: id101 transforma-se em 101.
    salaSelecionada = idSala.replace("id", "");


    document.getElementById("conteiner").style.display = "flex";


    carregarHorarios();

    atualizarLugaresDaSala();

}



// ============================================================
// 12. FECHAR MODAL
// ============================================================

function fecharModal() {

    document.getElementById("conteiner").style.display = "none";

}



// ============================================================
// 13. FECHAR CLICANDO FORA
// ============================================================

function fecharFora(event) {

    if (event.target.id === "conteiner") {

        fecharModal();

    }

}



// ============================================================
// 14. FORMATAR DATA ISO
// ============================================================

function formatarDataISO(data) {

    let ano = data.getFullYear();

    let mes = String(data.getMonth() + 1).padStart(2, "0");

    let dia = String(data.getDate()).padStart(2, "0");


    return `${ano}-${mes}-${dia}`;

}



// ============================================================
// 15. ADICIONAR MESES
// ============================================================

function adicionarMeses(data, quantidade) {

    let ano = data.getFullYear();

    let mes = data.getMonth() + quantidade;

    let diaOriginal = data.getDate();


    let ultimoDia = new Date(ano, mes + 1, 0).getDate();

    let novoDia = Math.min(diaOriginal, ultimoDia);


    return new Date(ano, mes, novoDia);

}



// ============================================================
// 16. CONFIGURAR MESES
// ============================================================

function configurarMeses() {

    if (!seletorDeMes) {

        console.error("Seletor de meses não encontrado.");

        return;

    }


    seletorDeMes.innerHTML = '<option value="">Selecione um mês</option>';


    let hoje = new Date();

    let limite = adicionarMeses(hoje, 3);


    let mesAtual = new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        1
    );


    while (

        mesAtual <= new Date(
            limite.getFullYear(),
            limite.getMonth(),
            1
        )

    ) {

        let ano = mesAtual.getFullYear();

        let mes = String(mesAtual.getMonth() + 1).padStart(2, "0");

        let valor = `${ano}-${mes}`;


        let nomeMes = mesAtual.toLocaleDateString("pt-BR", {

            month: "long",

            year: "numeric"

        });


        let opcao = document.createElement("option");

        opcao.value = valor;

        opcao.textContent = nomeMes;


        seletorDeMes.appendChild(opcao);


        mesAtual.setMonth(mesAtual.getMonth() + 1);

    }

}



// ============================================================
// 17. CARREGAR DIAS
// ============================================================

function carregarDias() {

    seletorDeDia.innerHTML = "";

    seletorDeHora.innerHTML = "";


    seletorDeHora.innerHTML =
        '<option value="">Primeiro selecione uma data</option>';

    seletorDeHora.disabled = true;


    if (seletorDeMes.value === "") {

        seletorDeDia.innerHTML =
            '<option value="">Primeiro selecione um mês</option>';

        seletorDeDia.disabled = true;

        atualizarLugaresDaSala();

        return;

    }


    let partes = seletorDeMes.value.split("-");

    let ano = Number(partes[0]);

    let mes = Number(partes[1]);


    let hoje = new Date();

    hoje.setHours(0, 0, 0, 0);


    let limite = adicionarMeses(hoje, 3);

    limite.setHours(0, 0, 0, 0);


    let quantidadeDias = new Date(ano, mes, 0).getDate();


    let primeiraOpcao = document.createElement("option");

    primeiraOpcao.value = "";

    primeiraOpcao.textContent = "Selecione um dia";

    seletorDeDia.appendChild(primeiraOpcao);


    for (let dia = 1; dia <= quantidadeDias; dia++) {

        let dataEscolhida = new Date(ano, mes - 1, dia);


        if (dataEscolhida < hoje) {

            continue;

        }


        if (dataEscolhida > limite) {

            continue;

        }


        let opcao = document.createElement("option");

        opcao.value = formatarDataISO(dataEscolhida);

        opcao.textContent = dia;


        seletorDeDia.appendChild(opcao);

    }


    seletorDeDia.disabled = false;


    atualizarLugaresDaSala();

}



// ============================================================
// 18. CARREGAR HORÁRIOS
// ============================================================

function carregarHorarios() {

    let horarioAnterior = seletorDeHora.value;


    seletorDeHora.innerHTML = "";


    if (seletorDeDia.value === "") {

        seletorDeHora.innerHTML =
            '<option value="">Primeiro selecione uma data</option>';

        seletorDeHora.disabled = true;

        atualizarLugaresDaSala();

        return;

    }


    if (!salaSelecionada) {

        seletorDeHora.innerHTML =
            '<option value="">Selecione uma sala primeiro</option>';

        seletorDeHora.disabled = true;

        return;

    }


    let primeiraOpcao = document.createElement("option");

    primeiraOpcao.value = "";

    primeiraOpcao.textContent = "Selecione um horário";

    seletorDeHora.appendChild(primeiraOpcao);


    let dataEscolhida = seletorDeDia.value;

    let sala = salas[salaSelecionada];


    horariosDisponiveis.forEach(function(horario) {

        let opcao = document.createElement("option");

        opcao.value = horario.valor;


        let quantidadeReservada = contarReservas(
            salaSelecionada,
            dataEscolhida,
            horario.valor
        );


        let quantidadeLivre =
            sala.capacidade - quantidadeReservada;


        if (quantidadeLivre <= 0) {

            opcao.textContent = horario.texto + " - Lotado";

            opcao.disabled = true;

        } else {

            opcao.textContent =
                `${horario.texto} - ${quantidadeLivre} lugares disponíveis`;

        }


        seletorDeHora.appendChild(opcao);

    });


    seletorDeHora.disabled = false;


    let opcaoAnterior = Array.from(seletorDeHora.options).find(
        function(opcao) {

            return (

                opcao.value === horarioAnterior &&

                !opcao.disabled

            );

        }
    );


    if (opcaoAnterior) {

        seletorDeHora.value = horarioAnterior;

    } else {

        seletorDeHora.value = "";

    }


    atualizarLugaresDaSala();

}



// ============================================================
// 19. EVENTOS DO CALENDÁRIO
// ============================================================

seletorDeMes.addEventListener("change", carregarDias);

seletorDeDia.addEventListener("change", carregarHorarios);

seletorDeHora.addEventListener("change", atualizarLugaresDaSala);



// ============================================================
// 20. REALIZAR RESERVA
// ============================================================

function reservarLugar(nomeGrupo, listaDaSala, mensagemDaSala, idConteinerHTML) {

    let mensagem = document.getElementById(mensagemDaSala);


    // Identifica a sala pelo nome do grupo.
    let numeroSala = nomeGrupo.replace("escolha-", "");

    let sala = salas[numeroSala];


    if (!sala) {

        mensagem.innerText = "Sala não encontrada.";

        mensagem.style.color = "red";

        return;

    }


    // --------------------------------------------------------
    // CAPTURAR LUGAR
    // --------------------------------------------------------

    let opcaoMarcada = document.querySelector(
        `input[name="${nomeGrupo}"]:checked`
    );


    // --------------------------------------------------------
    // CAPTURAR DATA E HORÁRIO
    // --------------------------------------------------------

    let dataDisponivel = seletorDeDia.value;

    let horaDisponivel = seletorDeHora.value;


    // --------------------------------------------------------
    // CAPTURAR DADOS DO CLIENTE
    // --------------------------------------------------------

    let nomeCliente = document
        .getElementById("nome-cliente")
        .value
        .trim();


    let telefoneCliente = document
        .getElementById("telefone-cliente")
        .value
        .trim();


    let emailCliente = document
        .getElementById("email-cliente")
        .value
        .trim();


    // --------------------------------------------------------
    // VALIDAR LUGAR
    // --------------------------------------------------------

    if (!opcaoMarcada) {

        mensagem.innerText = "Selecione um lugar antes de reservar.";

        mensagem.style.color = "red";

        return;

    }


    let numeroDoLugar = Number(opcaoMarcada.value);


    // --------------------------------------------------------
    // VALIDAR CAMPOS
    // --------------------------------------------------------

    if (

        dataDisponivel === "" ||

        horaDisponivel === "" ||

        nomeCliente === "" ||

        telefoneCliente === "" ||

        emailCliente === ""

    ) {

        mensagem.innerText =
            "Preencha todos os campos e selecione data e horário.";

        mensagem.style.color = "red";

        return;

    }


    // --------------------------------------------------------
    // VALIDAR SE O LUGAR PERTENCE À SALA
    // --------------------------------------------------------

    if (!sala.lugares.includes(numeroDoLugar)) {

        mensagem.innerText = "Número de lugar inválido.";

        mensagem.style.color = "red";

        return;

    }


    // --------------------------------------------------------
    // VERIFICAR RESERVA DUPLICADA
    // --------------------------------------------------------

    let reservaDuplicada = reservasRealizadas.some(
        function(reserva) {

            return (

                reserva.sala === numeroSala &&

                reserva.data === dataDisponivel &&

                reserva.hora === horaDisponivel &&

                Number(reserva.lugar) === numeroDoLugar

            );

        }
    );


    if (reservaDuplicada) {

        mensagem.innerText =
            "Este lugar já foi reservado. Escolha outro.";

        mensagem.style.color = "red";

        carregarHorarios();

        return;

    }


    // --------------------------------------------------------
    // VERIFICAR CAPACIDADE
    // --------------------------------------------------------

    let quantidadeReservada = contarReservas(
        numeroSala,
        dataDisponivel,
        horaDisponivel
    );


    if (quantidadeReservada >= sala.capacidade) {

        mensagem.innerText = "Este horário está lotado.";

        mensagem.style.color = "red";

        carregarHorarios();

        return;

    }


    // --------------------------------------------------------
    // VERIFICAR DISPONIBILIDADE DO LUGAR
    // --------------------------------------------------------

    let lugaresLivres = obterLugaresDisponiveis(
        numeroSala,
        dataDisponivel,
        horaDisponivel
    );


    if (!lugaresLivres.includes(numeroDoLugar)) {

        mensagem.innerText = "Este lugar não está mais disponível.";

        mensagem.style.color = "red";

        carregarHorarios();

        return;

    }


    // --------------------------------------------------------
    // CRIAR OBJETO DA RESERVA
    // --------------------------------------------------------

    let novaReserva = {

        sala: numeroSala,

        lugar: numeroDoLugar,

        data: dataDisponivel,

        hora: horaDisponivel,

        cliente: nomeCliente,

        telefone: telefoneCliente,

        email: emailCliente

    };


    // --------------------------------------------------------
    // REGISTRAR E SALVAR
    // --------------------------------------------------------

    reservasRealizadas.push(novaReserva);


    // Se não conseguir salvar, desfaz a inclusão no array.
    if (!salvarReservas()) {

        reservasRealizadas.pop();

        mensagem.innerText =
            "Não foi possível concluir a reserva. Tente novamente.";

        mensagem.style.color = "red";

        return;

    }


    console.log("Reserva realizada:", novaReserva);


    // --------------------------------------------------------
    // MENSAGEM DE SUCESSO
    // --------------------------------------------------------

    let dataFormatada = dataDisponivel
        .split("-")
        .reverse()
        .join("/");


    mensagem.innerText =
        `Reserva confirmada! Lugar ${numeroDoLugar}, sala ${numeroSala}, data ${dataFormatada}, horário ${horaDisponivel}.`;

    mensagem.style.color = "green";


    // --------------------------------------------------------
    // ATUALIZAR DISPONIBILIDADE
    // --------------------------------------------------------

    carregarHorarios();


    // --------------------------------------------------------
    // LIMPAR DADOS DO CLIENTE
    // --------------------------------------------------------

    document.getElementById("nome-cliente").value = "";

    document.getElementById("telefone-cliente").value = "";

    document.getElementById("email-cliente").value = "";


    // --------------------------------------------------------
    // FECHAR MODAL E MOSTRAR CONFIRMAÇÃO
    // --------------------------------------------------------

    fecharModal();

    mostrarConfirmacao(novaReserva);

}



// ============================================================
// 21. ATUALIZAR STATUS DA VITRINE
// ============================================================

function atualizarStatusVitrine(listaDaSala, idStatus, idQtd, idBotao) {

    let badge = document.getElementById(idStatus);

    let qtdTexto = document.getElementById(idQtd);

    let botao = document.getElementById(idBotao);


    if (!badge || !qtdTexto || !botao) {

        return;

    }


    qtdTexto.innerText = listaDaSala.length;


    if (listaDaSala.length === 0) {

        badge.innerText = "Sem vagas";

        badge.classList.remove("disponivel");

        badge.classList.add("lotada");


        // A sala pode ter vagas em outros horários.
        botao.disabled = false;

        botao.innerText = "Consultar horários";

    } else {

        badge.innerText = "Disponível";

        badge.classList.remove("lotada");

        badge.classList.add("disponivel");

        botao.disabled = false;

        botao.innerText = "Agendar";

    }

}



// ============================================================
// 22. MOSTRAR CARD DE CONFIRMAÇÃO
// ============================================================

function mostrarConfirmacao(reserva) {

    let card = document.getElementById("modal-confirmacao");


    if (!card) {

        console.error("Modal de confirmação não encontrado.");

        return;

    }


    // Guarda a última reserva para gerar o PDF.
    ultimaReservaConfirmada = reserva;


    // Preencher dados do cliente.
    document.getElementById("confirma-nome").innerText =
        reserva.cliente;


    document.getElementById("confirma-telefone").innerText =
        reserva.telefone;


    document.getElementById("confirma-email").innerText =
        reserva.email;


    // Preencher sala.
    document.getElementById("confirma-sala").innerText =
        "Sala " + reserva.sala;


    // Preencher lugar.
    let campoLugar = document.getElementById("confirma-lugar");

    if (campoLugar) {

        campoLugar.innerText = reserva.lugar;

    }


    // Formatar data.
    let dataFormatada = reserva.data
        .split("-")
        .reverse()
        .join("/");


    document.getElementById("confirma-data").innerText =
        dataFormatada;


    // Encontrar horário.
    let horarioEncontrado = horariosDisponiveis.find(
        function(horario) {

            return horario.valor === reserva.hora;

        }
    );


    document.getElementById("confirma-horario").innerText =
        horarioEncontrado
            ? horarioEncontrado.texto
            : reserva.hora;


    // Exibir card.
    card.style.display = "flex";

}



// ============================================================
// 23. BAIXAR COMPROVANTE EM PDF
// ============================================================


function baixarComprovantePDF() {

    if (!ultimaReservaConfirmada) {
        alert("Não encontramos os dados da reserva.");
        return;
    }

    let reserva = ultimaReservaConfirmada;

    // Formatar data.
    let dataFormatada = reserva.data
        .split("-")
        .reverse()
        .join("/");

    // Encontrar horário.
    let horarioEncontrado = horariosDisponiveis.find(
        function(horario) {
            return horario.valor === reserva.hora;
        }
    );

    let horarioTexto = horarioEncontrado
        ? horarioEncontrado.texto
        : reserva.hora;

    // Evitar que os dados sejam interpretados como HTML.
    function escaparHTML(valor) {
        return String(valor).replace(/[&<>"']/g, function(caractere) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[caractere];
        });
    }

    // Abrir uma nova janela para impressão.
    let janela = window.open("", "_blank");

    if (!janela) {
        alert("O navegador bloqueou a janela. Permita pop-ups para este site.");
        return;
    }

    janela.document.write(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">

            <title>Comprovante de Reserva</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 40px;
                    color: #333;
                }

                .comprovante {
                    max-width: 650px;
                    margin: auto;
                    border: 1px solid #ddd;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .cabecalho {
                    background: #232d4b;
                    color: white;
                    text-align: center;
                    padding: 25px;
                }

                .conteudo {
                    padding: 30px;
                }

                h2 {
                    margin-top: 0;
                }

                .campo {
                    padding: 12px 0;
                    border-bottom: 1px solid #eee;
                }

                .campo strong {
                    display: inline-block;
                    width: 100px;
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
                    }

                    .comprovante {
                        border: 1px solid #ddd;
                    }
                }
            </style>
        </head>

        <body>

            <div class="comprovante">

                <div class="cabecalho">
                    <h1>COMPROVANTE DE RESERVA</h1>
                    <p>Sistema de Reserva de Salas</p>
                </div>

                <div class="conteudo">

                    <h2>Dados da reserva</h2>

                    <div class="campo">
                        <strong>Cliente:</strong>
                        ${escaparHTML(reserva.cliente)}
                    </div>

                    <div class="campo">
                        <strong>Telefone:</strong>
                        ${escaparHTML(reserva.telefone)}
                    </div>

                    <div class="campo">
                        <strong>E-mail:</strong>
                        ${escaparHTML(reserva.email)}
                    </div>

                    <div class="campo">
                        <strong>Sala:</strong>
                        ${escaparHTML("Sala " + reserva.sala)}
                    </div>

                    <div class="campo">
                        <strong>Lugar:</strong>
                        ${escaparHTML(reserva.lugar)}
                    </div>

                    <div class="campo">
                        <strong>Data:</strong>
                        ${escaparHTML(dataFormatada)}
                    </div>

                    <div class="campo">
                        <strong>Horário:</strong>
                        ${escaparHTML(horarioTexto)}
                    </div>

                    <div class="status">
                        RESERVA CONFIRMADA
                    </div>

                </div>

                <div class="rodape">
                    Comprovante gerado pelo Sistema de Reserva de Salas.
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




// ============================================================
// 24. FECHAR CARD DE CONFIRMAÇÃO
// ============================================================

function confirmarReserva() {

    let card = document.getElementById("modal-confirmacao");

    if (card) {

        card.style.display = "none";

    }

}



// ============================================================
// 25. INICIALIZAÇÃO DO SISTEMA
// ============================================================

// Configurar os meses disponíveis.
configurarMeses();


// Desenhar lugares iniciais da sala 101.
desenharLugares(
    salas["101"].lugares,
    salas["101"].idOpcoes,
    salas["101"].nomeGrupo
);


// Desenhar lugares iniciais da sala 102.
desenharLugares(
    salas["102"].lugares,
    salas["102"].idOpcoes,
    salas["102"].nomeGrupo
);


// Desenhar lugares iniciais da sala 103.
desenharLugares(
    salas["103"].lugares,
    salas["103"].idOpcoes,
    salas["103"].nomeGrupo
);


// ============================================================
// FIM DO JAVASCRIPT
// ============================================================