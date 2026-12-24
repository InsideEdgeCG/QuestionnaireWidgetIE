export interface QuestionnaireAnswer {
  question_id: number;
  answer_value: string;
}

export interface SubmissionRequest {
  questionnaire_id: number;
  version_id: number;
  answers: QuestionnaireAnswer[];
}

export interface SubmissionReceipt {
  response_id: number;
  questionnaire_id: number;
  version_id: number;
  submitted_at: string;
  message: string;
}
