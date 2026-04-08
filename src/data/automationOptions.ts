import { AutomationOption } from "../types.js";

export const automationOptions: AutomationOption[] = [
  {
    id: "reservas",
    label: "Reservas e disponibilidade",
    keywords: ["1", "reserva", "reservas", "disponibilidade", "diaria", "diarias"],
    menuNumber: 1
  },
  {
    id: "checkin",
    label: "Check-in e check-out",
    keywords: ["2", "check-in", "checkin", "check-out", "checkout", "entrada", "saida"],
    menuNumber: 2
  },
  {
    id: "acomodacoes",
    label: "Quartos, comodidades e regras",
    keywords: ["3", "quarto", "quartos", "comodidades", "regras", "pet", "pets"],
    menuNumber: 3
  },
  {
    id: "chegada",
    label: "Localizacao e chegada",
    keywords: ["4", "localizacao", "chegada", "endereco", "como chegar", "mapa"],
    menuNumber: 4
  },
  {
    id: "reserva_existente",
    label: "Alterar, confirmar ou cancelar reserva",
    keywords: ["5", "alterar", "confirmar", "cancelar", "reserva existente", "codigo"],
    menuNumber: 5
  },
  {
    id: "falar-recepcao",
    label: "Falar com a recepcao",
    keywords: ["6", "recepcao", "humano", "atendente", "falar com a recepcao"],
    menuNumber: 6
  },
  {
    id: "outros",
    label: "Outros assuntos",
    keywords: ["7", "outros", "outro"],
    menuNumber: 7
  }
];
