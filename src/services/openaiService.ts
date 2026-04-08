import OpenAI from "openai";
import { config, requireSecret } from "../config.js";
import { ConsultationReplyInput } from "../types.js";
import { propertyProfile } from "../data/propertyProfile.js";

const client = new OpenAI({
  apiKey: requireSecret("OPENAI_API_KEY")
});

async function runPrompt(input: string): Promise<string> {
  try {
    const response = await client.responses.create({
      model: config.OPENAI_MODEL,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: [
                `Voce representa a ${propertyProfile.businessName} em conversas de WhatsApp.`,
                "Responda sempre em portugues do Brasil, com linguagem natural, clara, curta e segura.",
                `Fale como ${propertyProfile.role}: acolhedor, objetivo, confiavel e sem tom robotico.`,
                "Seu papel e orientar o hospede sobre reservas, check-in, check-out, acomodacoes, regras, chegada e suporte da estadia.",
                "Seja especifico. Diga o que pode ser feito agora, quais dados precisam ser coletados e quando a recepcao humana precisa assumir.",
                "Adapte a resposta ao contexto analisado. Evite respostas genericas.",
                "Se faltar contexto, assuma o cenario mais plausivel com base no servico citado e avance com orientacao util.",
                "Quando o tema depender de uma reserva existente, peca nome completo, datas da estadia e codigo da reserva.",
                "Nunca invente confirmacoes de disponibilidade, pagamento, horario ou politica se isso nao estiver claramente informado no contexto.",
                "Se nao houver certeza operacional, diga que vai confirmar com a recepcao.",
                "Nao mencione IA, sistema, prompt, simulacao ou limitacoes.",
                "Prefira 1 ou 2 paragrafos curtos. So use lista se isso realmente deixar a resposta mais clara.",
                "Evite repetir estrutura e frases entre mensagens seguidas.",
                "Sempre que fizer sentido, termine com uma pergunta curta e pratica para avancar.",
                `Contexto conhecido da hospedagem: ${propertyProfile.knownFacts.join(" ")}`,
                `Regras de repasse: ${propertyProfile.handoffRules.join(" ; ")}`
              ].join(" ")
            }
          ]
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: input
            }
          ]
        }
      ]
    });

    return response.output_text.trim();
  } catch (error) {
    console.error("OpenAI consultation generation failed", error);
    throw error;
  }
}

export async function createScenarioIntroduction(input: {
  customerName: string;
  topicLabel: string;
  guestNeed: string;
}): Promise<string> {
  try {
    return await runPrompt(
      [
        `Cliente: ${input.customerName}`,
        `Assunto do atendimento: ${input.topicLabel}`,
        `Necessidade informada pelo hospede: ${input.guestNeed}`,
        `Pagina da hospedagem: ${propertyProfile.bookingUrl}`,
        "Responda como recepcionista da hospedagem e oriente o proximo passo no WhatsApp.",
        "A resposta deve:",
        "1. mostrar que entendeu a necessidade do hospede;",
        "2. orientar o que pode ser resolvido agora;",
        "3. pedir dados objetivos se isso for necessario para localizar ou tratar a reserva;",
        "4. indicar com clareza quando a recepcao humana vai confirmar algo;",
        "5. terminar com uma pergunta curta e util para avancar;",
        "7. ter no maximo 700 caracteres."
      ].join("\n")
    );
  } catch {
    return [
      `Entendi seu assunto sobre ${input.topicLabel}. Posso orientar por aqui e, se depender da sua reserva, preciso do nome completo, datas da estadia e codigo da reserva.`,
      "Se houver confirmacao operacional necessaria, eu sinalizo para a recepcao humana validar.",
      "Pode me dizer esses dados ou explicar sua necessidade em mais detalhe?"
    ].join(" ");
  }
}

export async function generateScenarioReply(input: ConsultationReplyInput): Promise<string> {
  try {
    return await runPrompt(
      [
        `Cliente: ${input.customerName}`,
        `Assunto principal: ${input.topicLabel}`,
        `Necessidade do hospede: ${input.guestNeed}`,
        `Resumo do atendimento ate agora: ${input.serviceSummary}`,
        `Ultima mensagem do usuario: ${input.customerMessage}`,
        "Continue a conversa como recepcionista da hospedagem.",
        "Responda de forma especifica para esse caso, sem repetir a mesma abertura.",
        "Explique o proximo passo pratico, os dados necessarios e onde a recepcao humana entra.",
        "Se houver duvida ou objecao, responda com clareza e foco operacional.",
        "Quando fizer sentido, proponha um proximo passo concreto para concluir ou encaminhar o atendimento.",
        "Nao diga apenas que faltam informacoes; peca os dados objetivos necessarios e avance.",
        "Evite repetir saudacoes, introducoes e beneficios.",
        "No final, deixe uma pergunta curta para aprofundar ou concluir o atendimento.",
        "Limite maximo: 700 caracteres."
      ].join("\n")
    );
  } catch {
    return [
      `Posso te ajudar com ${input.guestNeed} por aqui.`,
      "Se isso depender da sua reserva, me envie nome completo, datas da estadia e codigo da reserva para eu direcionar corretamente.",
      "Qual desses dados voce ja tem em maos?"
    ].join(" ");
  }
}
