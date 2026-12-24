export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
export const appMode = import.meta.env.VITE_APP_MODE === "api" ? "api" : "demo";
export const questionnaireId = Number(import.meta.env.VITE_QUESTIONNAIRE_ID || "2");
export const embeddedQuestionnaireId = Number(import.meta.env.VITE_EMBEDDED_QUESTIONNAIRE_ID || questionnaireId);

function validationMessage(body: unknown) {
  const detail = body && typeof body === "object" && "detail" in body ? body.detail : undefined;
  // Never echo FastAPI messages, inputs, or database details.
  if (Array.isArray(detail) && detail.some((issue: unknown) =>
    issue && typeof issue === "object" && "loc" in issue &&
    Array.isArray(issue.loc) && issue.loc.includes("answers"),
  )) return "One or more answers were rejected. Check your answers and try again.";
  return "FastAPI rejected the request. Check your answers and questionnaire configuration.";
}

export async function requestJson<T>(path: string, expectedStatus: 200 | 201, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL.trim().replace(/\/+$/, "")}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...init.headers },
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new Error(expectedStatus === 201
      ? "Connection lost. We couldn’t confirm whether your response was received."
      : "Could not reach FastAPI. Check that it is running and that the API URL or proxy is configured.");
  }
  if (response.status !== expectedStatus) {
    switch (response.status) {
      case 403: throw new Error("This site is not authorized to make this request. Check the registered test domain in the backend.");
      case 404: throw new Error("The published questionnaire or version is unavailable.");
      case 409: throw new Error("The questionnaire version changed. Reload the questionnaire before submitting again.");
      case 422: throw new Error(validationMessage(await response.json().catch(() => null)));
      case 500: throw new Error("FastAPI encountered an unexpected error. Please try again later.");
      case 503: throw new Error("FastAPI is temporarily unavailable. Please try again later.");
      default: throw new Error("FastAPI returned an unexpected response. Check your API configuration.");
    }
  }
  try {
    return await response.json() as T;
  } catch {
    throw new Error("FastAPI did not return the expected JSON. Check your API configuration.");
  }
}

// Diagnostics are opt-in; the preview does not poll the backend.
export const getApplicationInfo = () => requestJson<unknown>("/", 200);
export const getApplicationHealth = () => requestJson<unknown>("/health", 200);
export const getDatabaseHealth = () => requestJson<unknown>("/health/database", 200);
