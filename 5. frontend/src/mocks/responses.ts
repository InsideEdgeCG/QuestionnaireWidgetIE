export type FormValues = { previous: string; interest: string; zip: string; email: string };
export type ResponseRecord = FormValues & { id: string; date: string; client: string; questionnaire: string };

export const demoQuestionnaireName = "Clinical Trial Interest Survey";
export const initialResponses: ResponseRecord[] = [
  { id: "IE-02481", date: "May 18, 2026", client: "Northstar Health", previous: "Yes", interest: "Yes", zip: "60611", email: "riley.chen@example.com", questionnaire: demoQuestionnaireName },
  { id: "IE-02480", date: "May 18, 2026", client: "Crescent Care", previous: "No", interest: "Not sure", zip: "10016", email: "jordan.lee@example.com", questionnaire: "Community Research Survey" },
  { id: "IE-02479", date: "May 17, 2026", client: "Inside Edge", previous: "No", interest: "Yes", zip: "98101", email: "taylor.morgan@example.com", questionnaire: demoQuestionnaireName },
  { id: "IE-02478", date: "May 17, 2026", client: "Northstar Health", previous: "Yes", interest: "No", zip: "30309", email: "avery.patel@example.com", questionnaire: demoQuestionnaireName },
  { id: "IE-02477", date: "May 16, 2026", client: "Crescent Care", previous: "No", interest: "Yes", zip: "02110", email: "casey.williams@example.com", questionnaire: "Community Research Survey" },
  { id: "IE-02476", date: "May 16, 2026", client: "Inside Edge", previous: "Yes", interest: "Not sure", zip: "75201", email: "morgan.davis@example.com", questionnaire: demoQuestionnaireName },
];
