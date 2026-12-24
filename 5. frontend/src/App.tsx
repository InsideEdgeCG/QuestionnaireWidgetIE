import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import healthcareTeam from "./assets/healthcare-team.png";
import insideEdgeLogo from "./assets/inside-edge-logo.png";
import { appMode, embeddedQuestionnaireId, questionnaireId } from "./api/client";
import LiveQuestionnaire from "./components/questionnaire/LiveQuestionnaire";
import { demoQuestionnaireName, initialResponses, type FormValues, type ResponseRecord } from "./mocks/responses";
import type { SubmissionReceipt } from "./types/response";
import { AdminPortal } from "./pages/AdminPortal";
import { currentRoute, routeHref, useRoute } from "./routing";

type ConfirmationDetails = { id: string; date: string; message: string; client?: string };
const isApiMode = appMode === "api";

const emptyForm: FormValues = { previous: "", interest: "", zip: "", email: "" };

const submissionDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "long" });

function Logo() {
  return (
    <img
      src={insideEdgeLogo}
      alt="Inside Edge"
      className="h-[34px] w-auto object-contain sm:h-[40px]"
    />
  );
}

function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const paths: Record<string, ReactNode> = {
    form: <><path d="M7 3h10v4H7z" /><path d="M5 5H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M7 12h10M7 16h6" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z" /></>,
    check: <path d="m5 12 4.2 4.2L19 6.5" />,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    nodes: <><circle cx="5" cy="12" r="3" /><circle cx="19" cy="5" r="3" /><circle cx="19" cy="19" r="3" /><path d="m8 11 8-4M8 13l8 4" /></>,
    shield: <><path d="M12 3 4.5 6v5.5c0 4.7 3.2 8 7.5 9.5 4.3-1.5 7.5-4.8 7.5-9.5V6L12 3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 20h14" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    browser: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 6.5h.01M10 6.5h.01" /></>,
    code: <><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" /></>,
    cloud: <path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.3 8.2 5 5 0 0 0 7 18Z" />,
    database: <><ellipse cx="12" cy="5" rx="7" ry="3" /><path d="M5 5v7c0 1.7 3.1 3 7 3s7-1.3 7-3V5M5 12v7c0 1.7 3.1 3 7 3s7-1.3 7-3v-7" /></>,
    monitor: <><rect x="3" y="3" width="18" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    people: <><path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M19 8v6M16 11h6" /></>,
    activity: <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function QuestionnaireForm({ compact = false, onSuccess }: { compact?: boolean; onSuccess: (values: FormValues) => void }) {
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<FormValues>>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Partial<FormValues> = {};
    if (!values.previous) next.previous = "Please select an option.";
    if (!values.interest) next.interest = "Please select an option.";
    if (!/^\d{5}$/.test(values.zip)) next.zip = "Enter a valid 5-digit ZIP code.";
    if (!/^[a-z0-9][a-z0-9._+-]*@example\.(com|net|org)$/i.test(values.email)) next.email = "Use a fictional address such as name@example.com.";
    setErrors(next);
    if (!Object.keys(next).length) onSuccess(values);
  }

  function setField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  const radioGroup = (field: "previous" | "interest", options: string[]) => (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-[#006b91] ${values[field] === option ? "border-[#00aeef] bg-[#e8f8fd] text-[#006b91] shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-cyan-300"}`}>
          <input className="sr-only" type="radio" name={field} value={option} checked={values[field] === option} onChange={() => setField(field, option)} />
          <span className={`h-3.5 w-3.5 rounded-full border-[3px] ${values[field] === option ? "border-[#00aeef] bg-white" : "border-slate-300"}`} />
          {option}
        </label>
      ))}
    </div>
  );

  const questionClass = compact ? "space-y-2.5" : "space-y-3";
  return (
    <form onSubmit={submit} noValidate className={compact ? "space-y-5" : "space-y-6"}>
      <fieldset className={questionClass}>
        <legend className="mb-3 text-sm font-bold text-[#45464a]">Have you ever participated in a clinical trial? <span className="text-[#cc4f4f]">*</span></legend>
        {radioGroup("previous", ["Yes", "No"])}
        {errors.previous && <p className="text-xs font-semibold text-red-600">{errors.previous}</p>}
      </fieldset>
      <fieldset className={questionClass}>
        <legend className="mb-3 text-sm font-bold leading-snug text-[#45464a]">Are you interested in participating in a clinical trial in the future? <span className="text-[#cc4f4f]">*</span></legend>
        {radioGroup("interest", ["Yes", "No", "Not sure"])}
        {errors.interest && <p className="text-xs font-semibold text-red-600">{errors.interest}</p>}
      </fieldset>
      <div className={compact ? "grid gap-4 sm:grid-cols-2" : "grid gap-5 sm:grid-cols-2"}>
        <label className="space-y-2 text-sm font-bold text-[#45464a]">
          <span>ZIP code <span className="text-[#cc4f4f]">*</span></span>
          <input value={values.zip} onChange={(e) => setField("zip", e.target.value.replace(/\D/g, "").slice(0, 5))} inputMode="numeric" autoComplete="off" placeholder="e.g. 20850" className={`w-full rounded-xl border bg-white px-3.5 py-3 font-medium outline-none transition placeholder:text-slate-400 focus:border-[#00aeef] focus:ring-3 focus:ring-cyan-100 ${errors.zip ? "border-red-400" : "border-slate-200"}`} />
          {errors.zip && <span className="block text-xs font-semibold text-red-600">{errors.zip}</span>}
        </label>
        <label className="space-y-2 text-sm font-bold text-[#45464a]">
          <span>Email address <span className="text-[#cc4f4f]">*</span></span>
          <input value={values.email} onChange={(e) => setField("email", e.target.value)} type="email" autoComplete="off" placeholder="name@example.com" className={`w-full rounded-xl border bg-white px-3.5 py-3 font-medium outline-none transition placeholder:text-slate-400 focus:border-[#00aeef] focus:ring-3 focus:ring-cyan-100 ${errors.email ? "border-red-400" : "border-slate-200"}`} />
          {errors.email && <span className="block text-xs font-semibold text-red-600">{errors.email}</span>}
        </label>
      </div>
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00aeef] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(0,174,239,.22)] transition hover:-translate-y-0.5 hover:bg-[#0098d1]">
        Submit questionnaire <Icon name="arrow" className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed text-slate-500">
        <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-[#00aeef]" />
        <p>This conceptual prototype uses fictional data only. Do not enter real personal or health information.</p>
      </div>
    </form>
  );
}

type QuestionnairePageProps = { id: number; onSuccess: (values: FormValues) => void; onApiSuccess: (receipt: SubmissionReceipt) => void };

function Standalone({ id, onSuccess, onApiSuccess }: QuestionnairePageProps) {
  return (
    <main className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
      <div className="glow glow-one" />
      <div className="glow glow-two" />
      <div className="relative mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[.82fr_1.18fr] lg:gap-16">
        <section className="pt-4 lg:sticky lg:top-28 lg:pt-12">
          <div className="eyebrow"><span className="h-2 w-2 rounded-full bg-[#00aeef]" /> Participant experience</div>
          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#45464a] sm:text-5xl">Your experience can help shape what comes next.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">{isApiMode ? "Complete the published development questionnaire using fictional answers only." : "Tell us about your interest in clinical research. This short, four-question demonstration takes less than two minutes."}</p>
          <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
            {(isApiMode ? [["API", "mode"], ["FastAPI", "backend"], ["Test", "data only"]] : [["4", "questions"], ["< 2", "minutes"], ["100%", "conceptual"]]).map(([value, label]) => <div key={label} className="rounded-2xl border border-white bg-white/70 p-4 shadow-sm backdrop-blur"><div className="text-xl font-extrabold text-[#008fbe]">{value}</div><div className="mt-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</div></div>)}
          </div>
          <div className="mt-8 flex items-center gap-3 text-xs font-semibold text-slate-500"><Icon name="shield" className="h-5 w-5 text-[#00aeef]" /> Privacy-minded by design</div>
        </section>
        <section className="rounded-[28px] border border-white/80 bg-white p-5 shadow-[0_24px_70px_rgba(70,71,74,.12)] sm:p-8">
          {isApiMode ? <LiveQuestionnaire key={id} id={id} onSuccess={onApiSuccess} /> : <>
          <div className="mb-7 flex items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div><div className="text-xs font-extrabold uppercase tracking-[.16em] text-[#00aeef]">Clinical research</div><h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#45464a]">Clinical Trial Interest Survey</h2></div>
            <span className="rounded-full bg-[#e8f8fd] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#008fbe]">Demo form</span>
          </div>
          <QuestionnaireForm onSuccess={onSuccess} />
          </>}
        </section>
      </div>
    </main>
  );
}

function apiConfirmation(receipt: SubmissionReceipt): ConfirmationDetails {
  return { id: String(receipt.response_id), date: submissionDate.format(new Date(receipt.submitted_at)), message: receipt.message };
}

function EmbedForm({ id, simulate = false, onDemoSubmit }: { id: number; simulate?: boolean; onDemoSubmit: (values: FormValues) => ConfirmationDetails }) {
  const [receipt, setReceipt] = useState<ConfirmationDetails | null>(null);
  const usesApi = isApiMode && !simulate;
  return receipt ? <Confirmation submission={receipt} compact demo={!usesApi} onReturn={() => setReceipt(null)} /> :
    usesApi ? <LiveQuestionnaire id={id} onSuccess={(result) => setReceipt(apiConfirmation(result))} /> : <>
      <div className="mb-5 border-b border-slate-100 pb-5"><div className="eyebrow">Powered by Inside Edge · Demo mode</div><h2 className="mt-2 text-xl font-extrabold text-[#45464a]">{demoQuestionnaireName}</h2></div>
      <QuestionnaireForm compact onSuccess={(values) => setReceipt(onDemoSubmit(values))} />
    </>;
}

function Embedded({ id, onDemoSubmit }: { id: number; onDemoSubmit: (values: FormValues) => ConfirmationDetails }) {
  return (
    <main className="bg-[#f7f9f8]">
      <div className="border-b border-[#dce7e3] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-2.5 text-[#193e3b]"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#d9efea]"><Icon name="activity" className="h-5 w-5" /></div><div><div className="font-serif text-lg font-bold">Northstar Health</div><div className="text-[9px] font-bold uppercase tracking-[.18em] text-[#64817e]">Research & advisory</div></div></div>
          <span className="rounded-full bg-[#d9efea] px-3 py-2 text-sm font-semibold text-[#193e3b]">Fictional client site</span>
        </div>
      </div>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-16">
        <div className="mb-9 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#6b8581]"><span>Northstar Health website</span><span>•</span><span className="text-[#18795f]">Embedded experience</span></div>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_.86fr]">
          <div>
            <div className="relative overflow-hidden rounded-[30px]">
              <img src={healthcareTeam} alt="Healthcare research team reviewing information together" className="aspect-[4/3] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143f3a]/65 via-transparent to-transparent" />
              <div className="absolute bottom-0 p-7 text-white sm:p-10"><div className="mb-3 text-xs font-extrabold uppercase tracking-[.18em] text-emerald-100">Research participation</div><h1 className="max-w-xl font-serif text-4xl font-bold leading-tight sm:text-5xl">Better evidence starts with more voices.</h1></div>
            </div>
            <div className="mt-7 grid gap-5 sm:grid-cols-2"><div><div className="text-sm font-bold text-[#193e3b]">Patient-centered research</div><p className="mt-1 text-sm leading-6 text-[#667b78]">Building research programs around real community needs.</p></div><div><div className="text-sm font-bold text-[#193e3b]">Trusted collaboration</div><p className="mt-1 text-sm leading-6 text-[#667b78]">Connecting people, evidence and better outcomes.</p></div></div>
          </div>
          <div className="relative">
            <div className="absolute -inset-3 rounded-[30px] border border-dashed border-[#7aa99f]" />
            <div className="relative rounded-[24px] bg-white p-5 shadow-[0_20px_55px_rgba(30,65,59,.13)] sm:p-7">
              <p className="mb-4 text-sm text-slate-600">
                {isApiMode
                  ? "Live questionnaire connected to FastAPI and PostgreSQL. Local integration demonstration only."
                  : "Simulated questionnaire using fictional demonstration data."}
              </p>

              <EmbedForm id={id} onDemoSubmit={onDemoSubmit} />
            </div>
            <div className="absolute -right-2 -top-3 rounded-full bg-[#193e3b] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">Embedded widget</div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Confirmation({ onReturn, submission, compact = false, demo = !isApiMode }: { onReturn: () => void; submission: ConfirmationDetails | null; compact?: boolean; demo?: boolean }) {
  const Wrapper = compact ? "section" : "main";
  return (
    <Wrapper className={compact ? "grid place-items-center" : "grid min-h-[calc(100vh-145px)] place-items-center bg-[#f5fbfd] px-4 py-12"}>
      <div className={`w-full max-w-xl rounded-[30px] bg-white text-center ${compact ? "p-2" : "border border-white p-6 shadow-[0_24px_70px_rgba(70,71,74,.12)] sm:p-12"}`} aria-live="polite">
        <div className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${submission ? "bg-[#e6f5ed] text-[#25855d]" : "bg-[#e8f8fd] text-[#006b91]"}`}><Icon name={submission ? "check" : "form"} className="h-10 w-10" /></div>
        <div className="mt-7 text-xs font-extrabold uppercase tracking-[.18em] text-[#24805d]">{submission ? "Response received" : "Confirmation"}</div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-.035em] text-[#45464a] sm:text-4xl">{submission ? "Thank you for sharing your interest." : "No submission to confirm yet"}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-600">{submission?.message ?? "Submit a questionnaire to see its confirmation here."}</p>
        {submission && <div className="mt-8 rounded-2xl bg-[#f5fbfd] p-5 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-bold uppercase tracking-wider text-slate-500">Response reference</span><span className="break-all font-mono text-sm font-bold text-[#006b91]">{submission.id}</span></div>
          <div className="mt-2 text-right text-sm text-slate-600">{submission.date}{submission.client && ` · ${submission.client}`}</div>
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Icon name="shield" className="h-4 w-4 text-[#00aeef]" /> {demo ? "Fictional response only — not sent to a server" : "Keep this ID for reference. It does not grant access."}</div>
        </div>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={onReturn} className="min-h-11 rounded-xl bg-[#00aeef] px-6 py-3 text-sm font-bold text-[#162b35] hover:bg-[#0098d1]">Return to questionnaire</button>
        </div>
      </div>
    </Wrapper>
  );
}

function Admin({ responses }: { responses: ResponseRecord[] }) {
  const [search, setSearch] = useState("");
  const [interest, setInterest] = useState("All interest");
  const [client, setClient] = useState("All clients");
  const [questionnaire, setQuestionnaire] = useState("All questionnaires");
  const [exported, setExported] = useState(false);
  const filtered = useMemo(() => responses.filter((row) => {
    const matchesSearch = Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (interest === "All interest" || row.interest === interest) && (client === "All clients" || row.client === client) &&
      (questionnaire === "All questionnaires" || row.questionnaire === questionnaire);
  }), [responses, search, interest, client, questionnaire]);
  const clients = useMemo(() => Array.from(new Set(responses.map((row) => row.client))).sort(), [responses]);
  const questionnaires = useMemo(() => Array.from(new Set(responses.map((row) => row.questionnaire))).sort(), [responses]);

  function exportCsv() {
    const headers = ["Submission ID", "Date", "Client", "Questionnaire", "Previous participation", "Interest", "ZIP code", "Email"];
    const csv = [headers, ...filtered.map((r) => [r.id, r.date, r.client, r.questionnaire, r.previous, r.interest, r.zip, r.email])].map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "inside-edge-fictional-responses.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    setExported(true);
    window.setTimeout(() => setExported(false), 2400);
  }

  const interestedCount = responses.filter((row) => row.interest === "Yes").length;
  const previousCount = responses.filter((row) => row.previous === "Yes").length;
  const percentage = (count: number) => responses.length ? `${((count / responses.length) * 100).toFixed(1)}% of responses` : "No responses";
  const stats = [
    { label: "Total responses", value: responses.length.toLocaleString(), note: "Available demonstration records", icon: "chart", color: "bg-[#e8f8fd] text-[#008fbe]" },
    { label: "Interested participants", value: interestedCount.toLocaleString(), note: percentage(interestedCount), icon: "people", color: "bg-[#e7f5ef] text-[#25795a]" },
    { label: "Previous participants", value: previousCount.toLocaleString(), note: percentage(previousCount), icon: "activity", color: "bg-[#f3edfb] text-[#7450a3]" },
    { label: "Active questionnaires", value: questionnaires.length.toLocaleString(), note: `Across ${clients.length} fictional ${clients.length === 1 ? "client" : "clients"}`, icon: "form", color: "bg-[#fff3e3] text-[#a96718]" },
  ];
  return (
    <section className="bg-[#f5f6f6] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div><div className="eyebrow">Fictional example</div><h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#45464a]">Clinical research response example</h2><p className="mt-2 max-w-2xl text-sm text-slate-600">These columns are specific to this sample survey. API submissions are never listed.</p></div>
          <button onClick={exportCsv} className="flex w-fit items-center gap-2 rounded-xl bg-[#00aeef] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#0098d1]"><Icon name={exported ? "check" : "download"} className="h-4 w-4" />{exported ? "CSV downloaded" : "Export CSV"}</button>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => <div key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(70,71,74,.045)]"><div className="flex items-start justify-between"><div><div className="text-xs font-bold uppercase tracking-[.1em] text-slate-500">{stat.label}</div><div className="mt-3 text-3xl font-extrabold tracking-tight text-[#45464a]">{stat.value}</div></div><div className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}><Icon name={stat.icon} /></div></div><div className="mt-3 text-xs font-semibold text-slate-500">{stat.note}</div></div>)}
        </div>
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(70,71,74,.045)]">
          <div className="border-b border-slate-100 p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div><h2 className="font-extrabold text-[#45464a]">Recent responses</h2><p className="mt-1 text-xs text-slate-500">Showing {filtered.length} fictional records</p></div>
              <div className="flex flex-col flex-wrap gap-2 sm:flex-row">
                <label className="relative min-w-0 sm:min-w-48"><Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input aria-label="Search responses" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search responses..." className="min-h-11 w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-cyan-400" /></label>
                <select aria-label="Filter by interest" value={interest} onChange={(e) => setInterest(e.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600"><option>All interest</option><option>Yes</option><option>No</option><option>Not sure</option></select>
                <select aria-label="Filter by client" value={client} onChange={(e) => setClient(e.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600"><option>All clients</option>{clients.map((clientName) => <option key={clientName}>{clientName}</option>)}</select>
                <select aria-label="Filter by questionnaire" value={questionnaire} onChange={(e) => setQuestionnaire(e.target.value)} className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-600"><option>All questionnaires</option>{questionnaires.map((name) => <option key={name}>{name}</option>)}</select>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead className="bg-[#f7f8f8] text-[10px] font-extrabold uppercase tracking-[.12em] text-slate-500"><tr>{["Submission ID", "Date", "Client", "Previous participation", "Interest", "ZIP code", "Email address"].map((h) => <th key={h} className="px-5 py-3.5">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100 text-sm">{filtered.map((row) => <tr key={row.id} className="transition hover:bg-cyan-50/40"><td className="px-5 py-4 font-mono text-xs font-bold text-[#008fbe]">{row.id}</td><td className="px-5 py-4 text-slate-500">{row.date}</td><td className="px-5 py-4 font-semibold text-[#5f6064]">{row.client}<span className="block text-sm font-normal text-slate-600">{row.questionnaire}</span></td><td className="px-5 py-4 text-slate-600">{row.previous}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${row.interest === "Yes" ? "bg-emerald-50 text-emerald-700" : row.interest === "No" ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{row.interest}</span></td><td className="px-5 py-4 font-mono text-xs text-slate-600">{row.zip}</td><td className="px-5 py-4 text-slate-500">{row.email}</td></tr>)}</tbody>
            </table>
            {!filtered.length && <div className="p-12 text-center text-sm text-slate-500">No responses match the current filters.</div>}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-xs text-slate-500"><span>Fictional demonstration data</span><span>Demo session only</span></div>
        </section>
      </div>
    </section>
  );
}

function Architecture() {
  const [copied, setCopied] = useState<"iframe" | "javascript" | null>(null);
  const iframeCode = `<iframe
  src="https://questionnaire.example.invalid/#/embed/2"
  title="Clinical Trial Interest Survey"
  width="100%"
  height="720"
></iframe>`;
  const javascriptCode = `<script
  src="https://questionnaire.example.invalid/widget.js"
  data-client-id="illustrative-client-id"
  async
></script>`;
  const steps = [
    { title: "Client Website", subtitle: "Registered test domain", icon: "browser", detail: "The sample site shows where a widget would fit. Production cross-domain authorization is pending." },
    { title: "Embeddable React Questionnaire", subtitle: "Standalone or widget", icon: "code", detail: "Fetches the published version and submits answers through FastAPI only." },
    { title: "FastAPI", subtitle: "Python · Pydantic · SQLAlchemy", icon: "nodes", detail: "Serves published questionnaires and processes responses under backend domain rules." },
    { title: "PostgreSQL", subtitle: "Restricted database permissions", icon: "database", detail: "A dedicated submission function validates and stores responses and answers." },
  ];
  const tableGroups = [
    ["Clients & access", ["clients", "users", "allowed_domains", "questionnaire_permissions"]],
    ["Questionnaire content", ["questionnaires", "questionnaire_versions", "questions", "question_options", "question_media"]],
    ["Submission data", ["responses", "response_answers"]],
    ["Operations & audit", ["questionnaire_comments", "questionnaire_deletion_requests", "audit_logs"]],
  ] as const;

  async function copyCode(type: "iframe" | "javascript", code: string) {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }
    setCopied(type);
    window.setTimeout(() => setCopied(null), 2000);
  }

  return (
    <main className="relative overflow-hidden bg-[#f7fbfc] px-4 py-10 sm:px-6 sm:py-14">
      <div className="glow glow-three" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center"><div className="eyebrow justify-center">System architecture</div><h1 className="mt-4 text-3xl font-extrabold tracking-[-.04em] text-[#45464a] sm:text-5xl">One questionnaire platform.<br />Many client experiences.</h1><p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">A conceptual flow for reusable embedding, independently hosted services and centralized data collection.</p></div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
          {steps.map((step, index) => (
            <div key={step.title} className="contents">
              <div className="group relative rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(70,71,74,.06)] transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg">
                <div className="flex items-start justify-between"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#e8f8fd] text-[#008fbe]"><Icon name={step.icon} className="h-6 w-6" /></div><span className="font-mono text-xs font-bold text-slate-300">0{index + 1}</span></div>
                <h2 className="mt-5 font-extrabold text-[#45464a]">{step.title}</h2><div className="mt-1 text-sm font-bold text-[#006b91]">{step.subtitle}</div><p className="mt-3 text-sm leading-5 text-slate-600">{step.detail}</p>
              </div>
              {index < steps.length - 1 && <div className="hidden items-center text-[#78cfe9] lg:flex"><Icon name="arrow" /></div>}
            </div>
          ))}
        </div>
        <section className="mt-10 rounded-[26px] border border-slate-200 bg-white p-6 sm:p-8">
          <div className="eyebrow">Implemented database schema</div>
          <h2 className="mt-3 text-2xl font-extrabold text-[#45464a]">14 PostgreSQL tables</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">React never connects directly to PostgreSQL. These tables describe the database, not the public API. Administrative access and media delivery are not exposed by the current API.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {tableGroups.map(([title, tables]) => <div key={title} className="min-w-0 rounded-2xl bg-slate-50 p-4">
              <h3 className="font-bold text-[#45464a]">{title}</h3>
              <ul className="mt-2 space-y-1">{tables.map((table) => <li key={table} className="break-all font-mono text-sm text-slate-600">{table}</li>)}</ul>
            </div>)}
          </div>
        </section>
        <section className="mt-10 overflow-hidden rounded-[26px] bg-[#55565a] text-white shadow-[0_22px_50px_rgba(70,71,74,.2)]">
          <div className="grid lg:grid-cols-[1.1fr_.9fr]">
            <div className="p-7 sm:p-10"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-white/10"><Icon name="cloud" className="h-6 w-6 text-[#65d3f7]" /></div><div><div className="text-[10px] font-bold uppercase tracking-[.17em] text-cyan-200">Proposed cloud infrastructure</div><h2 className="mt-1 text-xl font-extrabold">Microsoft Azure</h2></div></div><p className="mt-5 max-w-xl text-sm leading-6 text-cyan-100/80">An initial proof of concept can use Azure App Service and Azure Database for PostgreSQL for hosted application services and centralized data. Azure API Management is an optional future service for additional gateway governance as the platform scales.</p></div>
            <div className="grid grid-cols-2 border-t border-white/10 lg:border-l lg:border-t-0">{[["App Service", "Initial hosted application"], ["API Management", "Optional future service"], ["PostgreSQL", "Central data store"], ["Monitor", "Operations & health"]].map(([title, text], i) => <div key={title} className={`p-5 sm:p-6 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t" : ""} border-white/10`}><div className="text-sm font-bold">{title}</div><div className="mt-1 text-[11px] text-cyan-200/70">{text}</div></div>)}</div>
          </div>
        </section>
        <section className="mt-10 rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(70,71,74,.06)] sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><div className="eyebrow">Embedding code demonstration</div><h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#45464a]">Two ways to embed the questionnaire</h2></div>
            <p className="max-w-md text-xs leading-5 text-slate-500">All domains, client identifiers and URLs below are illustrative placeholders only. They do not connect to a live service.</p>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {[
              { id: "iframe" as const, label: "HTML iframe", detail: "Simple, isolated website embed", code: iframeCode },
              { id: "javascript" as const, label: "JavaScript widget", detail: "Flexible client-side integration", code: javascriptCode },
            ].map((example) => (
              <div key={example.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-[#55565a]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div><div className="text-sm font-bold text-white">{example.label}</div><div className="mt-0.5 text-[10px] text-slate-300">{example.detail}</div></div>
                  <button onClick={() => copyCode(example.id, example.code)} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20" aria-label={`Copy ${example.label} code`}>
                    <Icon name={copied === example.id ? "check" : "copy"} className="h-4 w-4" />{copied === example.id ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 text-xs leading-6 text-cyan-100"><code>{example.code}</code></pre>
              </div>
            ))}
          </div>
        </section>
        <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-xs font-semibold text-slate-500">{[isApiMode ? "FastAPI mode" : "Local simulation only", "Fictional data only", "Proposed multi-client architecture", "No direct database access"].map((item) => <span key={item} className="flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-[#25835e]" />{item}</span>)}</div>
      </div>
    </main>
  );
}

const primaryLink = "inline-flex min-h-11 items-center rounded-xl bg-[#00aeef] px-5 py-3 text-sm font-bold text-[#162b35] hover:bg-[#0098d1]";
const secondaryLink = "inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#45464a] hover:bg-slate-50";

function Landing({ demo = false }: { demo?: boolean }) {
  const links = demo ? [
    ["Participant questionnaire", `#/questionnaire/${questionnaireId}`],
    ["Embedded client demonstration", "#/demo/embedded"],
    ["Architecture documentation", "#/architecture"],
  ] : [
    ["Open questionnaire", `#/questionnaire/${questionnaireId}`],
    ["Administrator portal", "#/admin/login"],
    ["Management demonstration", "#/demo"],
  ];
  return <main className="relative overflow-hidden bg-[#f7fbfc] px-4 py-14 sm:px-8 sm:py-20">
    <div className="glow glow-one" />
    <div className="relative mx-auto max-w-6xl">
      <p className="eyebrow">{demo ? "Management demonstration" : "Inside Edge · Development prototype"}</p>
      <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-[-.04em] text-[#45464a] sm:text-6xl">{demo ? "Explore the platform" : "Embeddable Questionnaire Platform"}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{demo ? "Walk through the participant, fictional client, and technical experiences. Use fictional information only." : "Deliver reusable questionnaires across client organizations and collect responses centrally through a published, versioned form."}</p>
      <div className="mt-7 flex flex-wrap gap-3">{links.map(([label, href], index) => <a key={href} href={href} className={index === 0 ? primaryLink : secondaryLink}>{label}</a>)}</div>
      <div className="mt-12 grid gap-4 md:grid-cols-3">{[
        ["form", "Reusable questionnaires", "Use the same published form in a standalone link or a minimal iframe view."],
        ["people", "Multi-client architecture", "Associate questionnaires and versions with client organizations."],
        ["database", "Centralized responses", "FastAPI processes submissions; the browser never connects directly to PostgreSQL."],
      ].map(([icon, label, text]) => <article key={label} className="rounded-2xl border border-slate-200 bg-white p-6">
        <Icon name={icon} className="h-6 w-6 text-[#006b91]" /><h2 className="mt-4 font-extrabold text-[#45464a]">{label}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
      </article>)}</div>
      <p className="mt-6 text-sm text-slate-600">For development and review only. Not a clinical trial recruitment service.</p>
    </div>
  </main>;
}

export default function App() {
  const route = useRoute();
  const [responses, setResponses] = useState<ResponseRecord[]>(initialResponses);
  const [lastSubmission, setLastSubmission] = useState<{ receipt: ConfirmationDetails; from: string } | null>(null);
  const participantRoute = /^\/(questionnaire|embed)\/([1-9]\d*)$/.exec(route);
  const participantId = Number(participantRoute?.[2]);
  const validParticipant = participantRoute && Number.isSafeInteger(participantId);
  const isEmbed = validParticipant && participantRoute[1] === "embed";
  const isDocumentation = route === "/demo" || route === "/demo/embedded" || route === "/architecture";
  const receipt = route === "/confirmation" && window.history.state?.submissionConfirmation === true ? lastSubmission : null;

  useEffect(() => {
    window.scrollTo(0, 0);
    const region = document.getElementById("page-content");
    region?.focus({ preventScroll: true });
  }, [route]);

  function submitDemo(values: FormValues, client: string): ConfirmationDetails {
    const submittedAt = new Date();
    const response: ResponseRecord = {
      ...values,
      client,
      questionnaire: demoQuestionnaireName,
      id: `IE-${submittedAt.getTime().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      date: submissionDate.format(submittedAt),
    };
    setResponses((current) => [response, ...current]);
    return { id: response.id, date: response.date, client: response.client, message: "Your fictional response was recorded in demo mode for this session. Nothing was sent to FastAPI." };
  }

  function showConfirmation(result: ConfirmationDetails) {
    if (currentRoute() !== route) return;
    setLastSubmission({ receipt: result, from: route });
    window.location.hash = "/confirmation";
    window.history.replaceState({ submissionConfirmation: true }, "");
  }

  if (route === "/admin" || route.startsWith("/admin/")) {
    return <div id="page-content" tabIndex={-1}><AdminPortal route={route} logo={<Logo />} example={<Admin responses={responses} />} /></div>;
  }
  if (isEmbed) return <main id="page-content" tabIndex={-1} className="mx-auto max-w-xl p-3 sm:p-5">
    <EmbedForm key={participantId} id={participantId} onDemoSubmit={(values) => submitDemo(values, "Inside Edge")} />
  </main>;

  const content = validParticipant ? <Standalone key={participantId} id={participantId}
    onSuccess={(values) => showConfirmation(submitDemo(values, "Inside Edge"))}
    onApiSuccess={(result) => showConfirmation(apiConfirmation(result))} />
    : route === "/confirmation" ? <Confirmation submission={receipt?.receipt ?? null} onReturn={() => { window.location.hash = receipt?.from ?? `/questionnaire/${questionnaireId}`; }} />
    : route === "/demo/embedded" ? <Embedded id={embeddedQuestionnaireId} onDemoSubmit={(values) => submitDemo(values, "Northstar Health")} />
    : route === "/architecture" ? <Architecture />
    : route === "/" || route === "/demo" ? <Landing demo={route === "/demo"} />
    : <main className="mx-auto max-w-4xl p-8"><h1 className="text-3xl font-bold text-[#45464a]">Page not found</h1><p className="mt-3 text-slate-600">Check the link and try again.</p></main>;
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {isDocumentation ? <a href="#/" aria-label="Inside Edge platform home"><Logo /></a> : <Logo />}
          {isDocumentation ? <nav aria-label="Demonstration navigation" className="flex flex-wrap gap-x-4">
            {([["/demo", "Demonstration"], ["/demo/embedded", "Client website"], ["/architecture", "Architecture"]]).map(([path, label]) => <a key={path} href={routeHref(path)} aria-current={route === path ? "page" : undefined} className={`inline-flex min-h-11 items-center px-2 text-sm font-bold ${route === path ? "text-[#006b91] underline underline-offset-4" : "text-slate-600"}`}>{label}</a>)}
          </nav> : <span className="text-sm font-semibold text-slate-600">{isApiMode ? "API mode" : "Demo mode"}</span>}
        </div>
      </header>
      <div id="page-content" tabIndex={-1}>{content}</div>
      <footer className="border-t border-slate-200 bg-white px-4 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left"><Logo /><p className="max-w-xl text-[11px] leading-5 text-slate-500">Demonstrates reusable website embedding and centralized data collection. Not a clinical trial recruitment service. Use fictional data only.</p><div className="text-xs font-bold uppercase tracking-wider text-slate-600">{isApiMode ? "API mode" : "Demo mode"}</div></div>
      </footer>
    </div>
  );
}
