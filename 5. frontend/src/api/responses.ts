import { requestJson } from "./client";
import type { SubmissionReceipt, SubmissionRequest } from "../types/response";

export async function postResponse(body: SubmissionRequest) {
  const receipt = await requestJson<SubmissionReceipt>("/api/v1/responses", 201, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!Number.isSafeInteger(receipt?.response_id) || receipt.questionnaire_id !== body.questionnaire_id ||
      receipt.version_id !== body.version_id || typeof receipt.message !== "string" ||
      typeof receipt.submitted_at !== "string" || !Number.isFinite(Date.parse(receipt.submitted_at))) {
    throw new Error("FastAPI returned an unreadable confirmation. We couldn’t verify your response reference.");
  }
  return receipt;
}
