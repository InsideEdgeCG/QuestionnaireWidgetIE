export type SupportedQuestionType = "radio" | "dropdown" | "text" | "textarea";

export interface QuestionOption {
  option_id: number;
  option_text: string;
  display_order: number;
}

export interface QuestionMedia {
  media_id: number;
  media_type: string;
  file_name: string;
  alt_text: string | null;
  caption: string | null;
  display_order: number;
}

export interface Question {
  question_id: number;
  question_text: string;
  question_type: string;
  is_required: boolean;
  display_order: number;
  options: QuestionOption[];
  media: QuestionMedia[];
}

export interface QuestionnaireVersion {
  version_id: number;
  version_number: number;
  status: string;
  published_at: string;
  design_settings: Record<string, unknown>;
  questions: Question[];
}

export interface PublishedQuestionnaire {
  questionnaire_id: number;
  questionnaire_name: string;
  client_id: number;
  client_name: string;
  version: QuestionnaireVersion;
}
