import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { getQuestionnaire } from "../../api/questionnaires";
import { postResponse } from "../../api/responses";
import type { PublishedQuestionnaire, Question, SupportedQuestionType } from "../../types/questionnaire";
import type { QuestionnaireAnswer, SubmissionReceipt } from "../../types/response";

const inputStyle = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm font-medium text-[#45464a] focus:border-[#00aeef] focus:ring-3 focus:ring-cyan-100";
const buttonStyle = "min-h-11 rounded-xl bg-[#00aeef] px-5 py-3 text-sm font-extrabold text-[#162b35] hover:bg-[#0098d1] disabled:cursor-not-allowed disabled:bg-slate-200";
const supportedTypes = new Set<string>(["radio", "dropdown", "text", "textarea"] satisfies SupportedQuestionType[]);
const byOrder = (a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order;

function QuestionField({ question, value, error, onChange }: {
  question: Question; value: string; error?: string; onChange: (value: string) => void;
}) {
  const id = useId();
  const label = <>{question.question_text}{question.is_required && <span className="text-[#b33d3d]"> *</span>}</>;
  const labelStyle = "mb-2 block text-sm font-bold text-[#45464a]";
  const options = [...question.options].sort(byOrder);
  const media = [...question.media].sort(byOrder);
  const props = { id, value, required: question.is_required, "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : undefined };

  return (
    <div data-question-id={question.question_id} className="space-y-2">
      {question.question_type === "radio" ? (
        <fieldset aria-describedby={props["aria-describedby"]}>
          <legend className={labelStyle}>{label}</legend>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => (
              <label key={option.option_id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-[#008fbe] ${value === option.option_text ? "border-[#00aeef] bg-[#e8f8fd] text-[#45464a]" : "border-slate-200 text-slate-600"}`}>
                <input type="radio" name={id} required={question.is_required} value={option.option_text} checked={value === option.option_text} onChange={() => onChange(option.option_text)} className="accent-[#007daa]" aria-invalid={!!error} />
                {option.option_text}
              </label>
            ))}
            {!question.is_required && value && <button type="button" className="min-h-11 px-3 text-sm font-bold text-[#006b91]" onClick={(e) => { const field = e.currentTarget.closest("fieldset"); onChange(""); field?.querySelector("input")?.focus(); }}>Clear selection</button>}
          </div>
        </fieldset>
      ) : (
        <div>
          <label htmlFor={id} className={labelStyle}>{label}</label>
          {question.question_type === "dropdown" ? (
            <select {...props} className={inputStyle} onChange={(e) => onChange(e.target.value)}>
              <option value="">Select an option</option>
              {options.map((option) => <option key={option.option_id} value={option.option_text}>{option.option_text}</option>)}
            </select>
          ) : question.question_type === "textarea" ? (
            <textarea {...props} rows={4} autoComplete="off" className={inputStyle} onChange={(e) => onChange(e.target.value)} />
          ) : (
            <input {...props} type="text" autoComplete="off" className={inputStyle} onChange={(e) => onChange(e.target.value)} />
          )}
        </div>
      )}
      {media.length > 0 && <ul className="space-y-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
        {media.map((item) => <li key={item.media_id}>{item.caption || item.alt_text || item.file_name || "Attachment"} — preview unavailable</li>)}
      </ul>}
      {error && <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}

function PublishedForm({ data, onSuccess }: { data: PublishedQuestionnaire; onSuccess: (receipt: SubmissionReceipt) => void }) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [failure, setFailure] = useState("");
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const questions = [...data.version.questions].sort(byOrder);
  const unsupported = questions.some((q) => !supportedTypes.has(q.question_type));
  const duplicateIds = new Set(questions.map((q) => q.question_id)).size !== questions.length;
  // Only this explicit setting is recognized. All other settings are ignored.
  const compact = data.version.design_settings?.spacing === "compact";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || unsupported || duplicateIds) return;
    const form = event.currentTarget;
    const nextErrors: Record<number, string> = {};
    const payload: QuestionnaireAnswer[] = [];
    for (const question of questions) {
      const value = answers[question.question_id] ?? "";
      if (value.trim()) payload.push({ question_id: question.question_id, answer_value: value });
      else if (question.is_required) nextErrors[question.question_id] = "Please answer this required question.";
    }
    setErrors(nextErrors);
    setFailure("");
    const firstMissing = questions.find((q) => nextErrors[q.question_id]);
    if (firstMissing) {
      form.querySelector<HTMLElement>(`[data-question-id="${firstMissing.question_id}"] :is(input,select,textarea)`)?.focus();
      return;
    }
    inFlight.current = true;
    setPending(true);
    try {
      const receipt = await postResponse({ questionnaire_id: data.questionnaire_id, version_id: data.version.version_id, answers: payload });
      onSuccess(receipt);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "The response could not be confirmed.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  if (unsupported || duplicateIds) return <p role="alert" className="text-sm font-semibold text-red-700">{unsupported ? "This published questionnaire contains a question type this prototype does not support." : "This published questionnaire has duplicate question identifiers and cannot be submitted."}</p>;

  return (
    <form onSubmit={submit} noValidate>
      <fieldset disabled={pending} aria-busy={pending} className={compact ? "space-y-4" : "space-y-6"}>
        <legend className="sr-only">Questionnaire answers</legend>
        {questions.map((q) => <QuestionField key={q.question_id} question={q} value={answers[q.question_id] ?? ""} error={errors[q.question_id]} onChange={(value) => {
          setAnswers((current) => ({ ...current, [q.question_id]: value }));
          setErrors((current) => ({ ...current, [q.question_id]: "" }));
        }} />)}
        {failure && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{failure}</p>}
        <button type="submit" className={`${buttonStyle} w-full`}>{pending ? "Submitting…" : "Submit questionnaire"}</button>
        {pending && <p role="status" className="text-sm text-slate-600">Waiting for FastAPI to confirm your response.</p>}
      </fieldset>
    </form>
  );
}

type LoadState = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; data: PublishedQuestionnaire };

/** Standalone or compact widget: no site navigation or assumptions about its host. */
export default function LiveQuestionnaire({ id, onSuccess }: { id: number; onSuccess: (receipt: SubmissionReceipt) => void }) {
  const [load, setLoad] = useState<LoadState>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getQuestionnaire(id, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setLoad({ kind: "ready", data }); },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoad({ kind: "error", message: error instanceof Error ? error.message : "Unable to load the questionnaire." });
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-100 pb-5">
        <p className="eyebrow">API mode · FastAPI</p>
        <h2 className="mt-2 break-words text-2xl font-extrabold tracking-tight text-[#45464a]">{load.kind === "ready" ? load.data.questionnaire_name : "Published questionnaire"}</h2>
        {load.kind === "ready" && <p className="mt-2 break-words text-sm text-slate-600">{load.data.client_name} · Published version {load.data.version.version_number}</p>}
      </div>
      {load.kind === "loading" && <p role="status" className="text-sm text-slate-600">Loading the questionnaire from FastAPI…</p>}
      {load.kind === "error" && <div className="space-y-3">
        <p role="alert" className="text-sm font-semibold text-red-700">{load.message}</p>
        <button type="button" className={buttonStyle} onClick={() => { setLoad({ kind: "loading" }); setAttempt((n) => n + 1); }}>Retry loading</button>
      </div>}
      <p className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600">This development prototype is for fictional data only. Do not enter real personal or health information.</p>
      {load.kind === "ready" && <PublishedForm data={load.data} onSuccess={onSuccess} />}
    </div>
  );
}
