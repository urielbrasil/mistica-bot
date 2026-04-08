export type ConversationStage =
  | "awaiting_topic_choice"
  | "awaiting_custom_topic"
  | "awaiting_topic_details"
  | "in_service";

export type AutomationOption = {
  id: string;
  label: string;
  keywords: string[];
  menuNumber: number;
};

export type ConversationState = {
  customerName: string;
  customerPhone: string;
  stage: ConversationStage;
  selectedTopic?: string;
  selectedTopicLabel?: string;
  guestNeed?: string;
  serviceSummary?: string;
  turns: number;
  lastUpdatedAt: string;
};

export type ConsultationReplyInput = {
  customerName: string;
  topicLabel: string;
  guestNeed: string;
  customerMessage: string;
  serviceSummary: string;
};
