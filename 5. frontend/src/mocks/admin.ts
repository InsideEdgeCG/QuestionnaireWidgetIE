export const clients = [
  { id: "C-101", name: "Northstar Health", status: "Active", created: "2026-04-12" },
  { id: "C-102", name: "Crescent Care", status: "Active", created: "2026-04-18" },
  { id: "C-103", name: "Inside Edge", status: "Active", created: "2026-04-20" },
  { id: "C-104", name: "Harbor Research", status: "Inactive", created: "2026-05-01" },
];

type VersionStatus = "draft" | "published" | "archived";
type DemoQuestion = { prompt: string; type: string; required: boolean; options?: string[] };
type DemoQuestionnaire = { id: string; name: string; clientId: string; versions: { number: number; status: VersionStatus }[]; questions: DemoQuestion[] };

export const questionnaires: DemoQuestionnaire[] = [
  { id: "2", name: "Clinical Trial Interest Survey", clientId: "C-101", versions: [{ number: 1, status: "archived" }, { number: 2, status: "published" }, { number: 3, status: "draft" }],
    questions: [{ prompt: "Have you participated in a clinical trial before?", type: "radio", required: true, options: ["Yes", "No"] }, { prompt: "Would you like to hear about future research?", type: "radio", required: true, options: ["Yes", "Not sure", "No"] }] },
  { id: "3", name: "Community Research Survey", clientId: "C-102", versions: [{ number: 1, status: "published" }],
    questions: [{ prompt: "Which research format works best for you?", type: "dropdown", required: true, options: ["Virtual", "In person"] }, { prompt: "What should we consider for future programs?", type: "textarea", required: false }] },
  { id: "4", name: "Research Follow-up", clientId: "C-103", versions: [{ number: 1, status: "draft" }],
    questions: [{ prompt: "What topic would you like to learn about?", type: "text", required: true }] },
  { id: "5", name: "Community Access Pilot", clientId: "C-104", versions: [{ number: 1, status: "archived" }],
    questions: [{ prompt: "How could we improve access?", type: "textarea", required: false }] },
];

export const clientName = (id: string) => clients.find((row) => row.id === id)?.name ?? "Unknown client";
export const questionnaireName = (id: string) => questionnaires.find((row) => row.id === id)?.name ?? "Unknown questionnaire";

export const demoResponses = [
  { id: "R-2406", questionnaireId: "2", version: 2, clientId: "C-101", domain: "northstar.example.invalid", submittedAt: "2026-05-18T15:42:00Z", answers: ["Yes", "Not sure"] },
  { id: "R-2405", questionnaireId: "3", version: 1, clientId: "C-102", domain: "crescent.example.invalid", submittedAt: "2026-05-18T14:20:00Z", answers: ["Virtual", "Offer evening sessions."] },
  { id: "R-2404", questionnaireId: "2", version: 2, clientId: "C-101", domain: "northstar.example.invalid", submittedAt: "2026-05-17T11:32:00Z", answers: ["No", "Yes"] },
  { id: "R-2403", questionnaireId: "3", version: 1, clientId: "C-102", domain: "crescent.example.invalid", submittedAt: "2026-05-16T13:10:00Z", answers: ["In person"] },
  { id: "R-2402", questionnaireId: "2", version: 2, clientId: "C-101", domain: "northstar.example.invalid", submittedAt: "2026-05-16T11:08:00Z", answers: ["No", "No"] },
  { id: "R-2401", questionnaireId: "5", version: 1, clientId: "C-104", domain: "harbor.example.invalid", submittedAt: "2026-05-15T09:42:00Z", answers: ["Offer more appointment options."] },
];
