# mistica-bot

Backend Node.js + TypeScript do recepcionista virtual da Hospedagem Mistica no WhatsApp.

## Objetivo

Este repositorio contem a inteligencia do bot:

- Meta WhatsApp Cloud API para mensagens
- OpenAI para respostas guiadas
- Railway para deploy
- GitHub para versionamento

O foco do bot e atuar como recepcionista da pousada, ajudando com:

- reservas e disponibilidade
- check-in e check-out
- quartos, comodidades e regras
- localizacao e chegada
- alteracao, confirmacao ou cancelamento de reserva
- triagem e repasse para recepcao humana

## O que esta implementado

- webhook de verificacao e entrada do WhatsApp
- menu inicial de atendimento da pousada
- memoria curta por numero de telefone
- respostas em portugues do Brasil com contexto de hospedagem
- coleta de dados de reserva quando necessario
- repasse para recepcao humana em excecoes ou confirmacoes operacionais
- deploy pronto para Railway

## Inicio rapido

```bash
npm install
cp .env.example .env
npm run dev
```

Abra `http://localhost:3000/health`.

## Variaveis de ambiente

Preencha no `.env` e depois replique no Railway:

- `WHATSAPP_VERIFY_TOKEN`: token de verificacao do webhook da Meta
- `WHATSAPP_ACCESS_TOKEN`: token da WhatsApp Cloud API
- `WHATSAPP_PHONE_NUMBER_ID`: phone number ID da Meta
- `OPENAI_API_KEY`: chave da OpenAI
- `OPENAI_MODEL`: padrao `gpt-4.1-mini`
- `BOOKING_API_KEY`: opcional por enquanto, para futura integracao direta com Booking.com
- `BOOKING_PROPERTY_ID`: opcional por enquanto, identificador da propriedade na Booking

## Railway

1. Conecte o repositorio `urielbrasil/mistica-bot` no Railway.
2. Abra o servico e entre em `Variables`.
3. Crie uma variavel por linha com o nome exato da `.env.example`.
4. Cole os valores e salve.
5. Redeploy o servico.

Exemplo de variaveis obrigatorias:

```text
WHATSAPP_VERIFY_TOKEN=...
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
```

Se ja tiver a chave da Booking:

```text
BOOKING_API_KEY=...
BOOKING_PROPERTY_ID=...
```

## Como incluir a key da Booking no Railway

No link do Railway que voce enviou:

1. Abra o servico correto.
2. Entre em `Variables`.
3. Clique em `New Variable`.
4. Adicione `BOOKING_API_KEY` no campo de nome.
5. Cole a chave no campo de valor.
6. Se tiver o identificador da propriedade, adicione tambem `BOOKING_PROPERTY_ID`.
7. Salve e rode um novo deploy.

Hoje o projeto aceita essas variaveis, mas a consulta direta a Booking ainda deve ser ligada conforme o endpoint/API real disponivel na sua conta.

## Fluxo atual

1. O hospede envia mensagem no WhatsApp.
2. O bot mostra o menu de atendimento.
3. O hospede escolhe o assunto.
4. O bot orienta, pede dados da reserva quando necessario e continua o atendimento.
5. Quando houver excecao ou confirmacao manual, o bot direciona para a recepcao humana.

Envie `menu` a qualquer momento para reiniciar o fluxo.

## Melhor caminho para evoluir

### Opcao 1: bot recepcionista informativo

Mais rapido para colocar no ar. O bot responde regras, chegada, acomodacoes e coleta dados para a equipe humana.

### Opcao 2: bot com pre-check-in e triagem

Melhor custo-beneficio. Alem de responder, coleta nome, datas, quantidade de hospedes, pet, horario previsto de chegada e observacoes.

### Opcao 3: bot com integracao direta a reservas

Melhor experiencia operacional. O bot consulta reserva, confirma status, localiza codigo, apoia alteracoes e reduz trabalho manual. Depende da API/escopo real da sua conta Booking.com ou de um middleware proprio.

## Estrutura

```text
src/
  config.ts
  server.ts
  data/
  services/
```
