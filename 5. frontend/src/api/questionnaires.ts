import { requestJson } from "./client";
import type { PublishedQuestionnaire } from "../types/questionnaire";

export async function getQuestionnaire(id: number, signal: AbortSignal) {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Set a valid questionnaire ID in the frontend configuration.");
  const data = await requestJson<PublishedQuestionnaire>(`/api/v1/questionnaires/${id}`, 200, { signal });
  if (data?.questionnaire_id !== id || typeof data.questionnaire_name !== "string" ||
      typeof data.client_name !== "string" || !Number.isSafeInteger(data.version?.version_id) ||
      data.version.status !== "published" || !Array.isArray(data.version.questions) ||
      !data.version.questions.every((q) => q && Number.isSafeInteger(q.question_id) &&
        typeof q.question_text === "string" && typeof q.question_type === "string" &&
        typeof q.is_required === "boolean" && Number.isFinite(q.display_order) &&
        Array.isArray(q.options) && q.options.every((opt) => opt && typeof opt.option_text === "string") &&
        Array.isArray(q.media))) {
    throw new Error("FastAPI did not return a usable published questionnaire.");
  }
  return data;
}
