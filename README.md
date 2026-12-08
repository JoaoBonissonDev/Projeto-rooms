# Rooms - Agendamento de Salas

Aplicação web estática para visualizar e reservar salas de reunião. Feita apenas
com **HTML, CSS e JavaScript puro**, sem dependências ou etapa de build.

## Funcionalidades

- Lista de salas com capacidade, recursos e status (disponível/ocupada).
- Popup de agendamento com validação de campos.
- Campos obrigatórios de responsável, telefone e e-mail.
- Validação de e-mail exigindo `@` e domínio `.com`.
- Bloqueio de datas passadas e de horário final menor que o inicial.
- Detecção de conflito de horários na mesma sala e data.
- Persistência das reservas no `localStorage` do navegador.
- Card de confirmação com os dados do agendamento.
- Geração de comprovante em PDF pela janela de impressão do navegador.
- Status das salas atualizado a cada minuto e ao voltar para a aba.
- Sincronização entre abas abertas.
- Popup acessível: foco preso, fechamento com `ESC` ou clique fora.
- Layout responsivo para celulares, incluindo áreas seguras e alvos de toque.

## Como rodar

Não há dependências. Basta abrir o `index.html` no navegador.

Se preferir servir por HTTP (recomendado para evitar restrições do navegador):

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Estrutura

```
.
├── index.html      # Estrutura e conteúdo
├── style.css       # Estilos e responsividade
├── script.js       # Lógica de agendamento e persistência
├── favicon.svg     # Ícone da aplicação
└── images/         # Fotos das salas
```

## Regras de negócio

- Um agendamento pertence a uma sala, uma data e um intervalo de horário.
- Dois agendamentos da mesma sala **não podem se sobrepor** na mesma data.
- Não é possível agendar para datas passadas.

## Notas

- Os dados ficam apenas no navegador do usuário (`localStorage`); não existe
  back-end nem compartilhamento entre dispositivos.
- As imagens em `images/` estão em resolução alta (1600×1194). Para produção,
  vale convertê-las para WebP e reduzi-las (ex.: largura de 600 px).
