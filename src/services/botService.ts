import {
  createScenarioIntroduction,
  generateScenarioReply
} from "./openaiService.js";
import {
  getConversationState,
  resetConversationState,
  saveConversationState
} from "./stateService.js";
import { automationOptions } from "../data/automationOptions.js";
import { AutomationOption, ConversationState } from "../types.js";
import { propertyProfile } from "../data/propertyProfile.js";

const restartKeywords = ["menu", "reiniciar", "reset", "comecar", "iniciar", "inicio"];

function buildBusinessMenu(input?: {
  customerName?: string;
  includeGreeting?: boolean;
}): string {
  const customerName = input?.customerName;
  const includeGreeting = input?.includeGreeting ?? false;
  const firstName = customerName?.trim().split(/\s+/)[0] ?? "cliente";
  const lines: string[] = [];

  if (includeGreeting) {
    lines.push(
      `Ola, ${firstName}. Eu sou a recepcao virtual da ${propertyProfile.businessName} e posso ajudar com reservas, chegada, hospedagem e suporte da sua estadia.`
    );
    lines.push("");
  }

  lines.push(
    "Escolha o assunto do seu atendimento:",
    ...automationOptions.map((option) => `${option.menuNumber}. ${option.label}`),
    "",
    "Se quiser recomecar a qualquer momento, envie: menu"
  );

  return lines.join("\n");
}

function normalizeMessage(message: string): string {
  return message
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function isRestartRequest(message: string): boolean {
  const normalized = normalizeMessage(message);
  return restartKeywords.includes(normalized);
}

function resolveBusinessOption(message: string): AutomationOption | undefined {
  const normalized = normalizeMessage(message);

  return automationOptions.find((option) =>
    option.keywords.some((keyword) => normalized === normalizeMessage(keyword))
  );
}

function createBaseState(input: {
  customerName?: string;
  customerPhone: string;
}): ConversationState {
  return {
    customerName: input.customerName?.trim() || "Cliente",
    customerPhone: input.customerPhone,
    stage: "awaiting_topic_choice",
    turns: 0,
    lastUpdatedAt: new Date().toISOString()
  };
}

export async function handleBotMessage(input: {
  customerName?: string;
  customerPhone: string;
  customerMessage: string;
}): Promise<string> {
  const customerMessage = input.customerMessage.trim();

  if (!customerMessage) {
    return buildBusinessMenu({
      customerName: input.customerName,
      includeGreeting: true
    });
  }

  if (isRestartRequest(customerMessage)) {
    resetConversationState(input.customerPhone);
    const freshState = createBaseState(input);
    saveConversationState(freshState);
    return buildBusinessMenu({
      customerName: freshState.customerName,
      includeGreeting: true
    });
  }

  const existingState = getConversationState(input.customerPhone);
  const state = existingState ?? createBaseState(input);

  if (!existingState) {
    saveConversationState(state);
  }

  if (state.stage === "awaiting_topic_choice") {
    const selectedOption = resolveBusinessOption(customerMessage);

    if (!selectedOption) {
      return buildBusinessMenu({
        customerName: state.customerName,
        includeGreeting: false
      });
    }

    if (selectedOption.id === "outros") {
      saveConversationState({
        ...state,
        stage: "awaiting_custom_topic"
      });

      return "Certo. Me diga qual e a sua duvida ou necessidade sobre a hospedagem.";
    }

    if (selectedOption.id === "falar-recepcao") {
      saveConversationState({
        ...state,
        stage: "in_service",
        selectedTopic: selectedOption.id,
        selectedTopicLabel: selectedOption.label,
        guestNeed: "falar diretamente com a recepcao",
        serviceSummary:
          "Atendimento direcionado para recepcao humana em casos que exigem confirmacao manual."
      });

      return "Posso encaminhar seu atendimento para a recepcao. Para agilizar, me envie seu nome completo, datas da hospedagem e, se houver, o codigo da reserva.";
    }

    saveConversationState({
      ...state,
      stage: "awaiting_topic_details",
      selectedTopic: selectedOption.id,
      selectedTopicLabel: selectedOption.label
    });

    return `Certo. Me diga o que voce precisa sobre ${selectedOption.label}. Se ja tiver reserva, pode enviar nome completo, datas e codigo da reserva.`;
  }

  if (state.stage === "awaiting_custom_topic") {
    saveConversationState({
      ...state,
      stage: "awaiting_topic_details",
      selectedTopic: "custom",
      selectedTopicLabel: customerMessage
    });

    return `Entendi. Me explique um pouco mais sobre esse assunto para eu te orientar da forma certa.`;
  }

  if (state.stage === "awaiting_topic_details") {
    const scenarioSummary = await createScenarioIntroduction({
      customerName: state.customerName,
      topicLabel: state.selectedTopicLabel ?? "atendimento geral",
      guestNeed: customerMessage
    });

    saveConversationState({
      ...state,
      stage: "in_service",
      guestNeed: customerMessage,
      serviceSummary: scenarioSummary,
      turns: state.turns + 1
    });

    return scenarioSummary;
  }

  const scenarioReply = await generateScenarioReply({
    customerName: state.customerName,
    topicLabel: state.selectedTopicLabel ?? "atendimento geral",
    guestNeed: state.guestNeed ?? "duvida sobre hospedagem",
    customerMessage,
    serviceSummary:
      state.serviceSummary ??
      "Atendimento inicial de hospedagem com orientacao clara, coleta de dados da reserva e repasse para humano quando necessario."
  });

  saveConversationState({
    ...state,
    stage: "in_service",
    turns: state.turns + 1
  });

  return scenarioReply;
}
