import { useState, type ReactNode } from "react";
import { clientName, clients, demoResponses, questionnaireName, questionnaires } from "../mocks/admin";
import { routeHref } from "../routing";

const groups = [
  ["Workspace", [["dashboard", "Overview"], ["clients", "Clients"], ["questionnaires", "Questionnaires"], ["responses", "Responses"], ["domains", "Allowed domains"]]],
  ["Administration", [["users", "Users and permissions"], ["comments", "Comments"], ["deletion-requests", "Deletion requests"], ["audit-logs", "Audit logs"]]],
] as const;
const card = "min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(70,71,74,.045)]";
const control = "min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#45464a]";
const action = "inline-flex min-h-11 items-center justify-center rounded-xl bg-[#e8f8fd] px-4 py-2 text-sm font-bold text-[#006184] hover:bg-[#d4f2fb]";
const disabledAction = "min-h-11 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed";
const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const formatTime = (value: string) => `${dateTime.format(new Date(value))} UTC`;

function Link({ to, children }: { to: string; children: ReactNode }) {
  return <a href={routeHref(to)} className={action}>{children}</a>;
}

function Disabled({ children }: { children: ReactNode }) {
  return <button type="button" disabled className={disabledAction}>{children}</button>;
}

function Status({ value }: { value: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold capitalize ${["published", "Active"].includes(value) ? "bg-emerald-50 text-emerald-800" : value === "draft" ? "bg-amber-50 text-amber-900" : "bg-slate-100 text-slate-700"}`}>{value}</span>;
}

function Table({ label, columns, rows }: { label: string; columns: string[]; rows: ReactNode[][] }) {
  return <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
    <table aria-label={label} className="w-full min-w-max text-left text-sm">
      <thead className="bg-[#f7f8f8] text-slate-700"><tr>{columns.map((column) => <th scope="col" key={column} className="px-4 py-3 font-bold">{column}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100 text-slate-700">{rows.map((row, index) => <tr key={index} className="hover:bg-cyan-50/40">{row.map((cell, column) => <td key={column} className="px-4 py-3">{cell}</td>)}</tr>)}</tbody>
    </table>
    {!rows.length && <p role="status" className="p-6 text-sm text-slate-600">No fictional records match these filters.</p>}
  </div>;
}

function ResponseTable({ records, onDetails }: { records: typeof demoResponses; onDetails?: (id: string) => void }) {
  return <Table label="Fictional responses" columns={["Reference", "Questionnaire", "Version", "Client", "Associated domain", "Submitted", ...(onDetails ? ["Details"] : [])]} rows={records.map((row) => [
    row.id, questionnaireName(row.questionnaireId), `v${row.version}`, clientName(row.clientId), row.domain, formatTime(row.submittedAt),
    ...(onDetails ? [<button type="button" className={action} aria-label={`View response ${row.id}`} onClick={() => onDetails(row.id)}>View</button>] : []),
  ])} />;
}

function Overview({ example }: { example: ReactNode }) {
  const statusCounts = ["published", "draft", "archived"].map((status) => [status, questionnaires.filter((q) => q.versions.some((v) => v.status === status)).length] as const);
  const totals = [["Total clients", clients.length], ["Total questionnaires", questionnaires.length], ["Total responses", demoResponses.length], ["Active client deployments", new Set(questionnaires.filter((q) => q.versions.some((v) => v.status === "published")).map((q) => q.clientId)).size]] as const;
  const days = [...new Set(demoResponses.map((row) => row.submittedAt.slice(0, 10)))].sort();
  return <div className="space-y-6">
    <div className="flex flex-wrap gap-2"><Link to="/admin/questionnaires">Browse questionnaires</Link><Link to="/admin/responses">Explore responses</Link><Disabled>Create questionnaire</Disabled></div>
    <section aria-label="Fictional dashboard metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {totals.map(([label, total]) => <article key={label} className={card}><h2 className="text-sm font-bold text-slate-600">{label}</h2><p className="mt-3 text-3xl font-extrabold text-[#45464a]">{total}</p><p className="mt-2 text-sm text-slate-600">Fictional workspace</p></article>)}
    </section>
    <div className="grid gap-4 xl:grid-cols-3">
      <section className={card}><h2 className="font-extrabold text-[#45464a]">Questionnaire status</h2><p className="mt-1 text-sm text-slate-600">A questionnaire can have versions in more than one status.</p><dl className="mt-4 space-y-3">{statusCounts.map(([status, count]) => <div key={status} className="flex justify-between"><dt><Status value={status} /></dt><dd className="font-bold">{count}</dd></div>)}</dl></section>
      <section className={card}><h2 className="font-extrabold text-[#45464a]">Client overview</h2><ul className="mt-4 space-y-3 text-sm">{clients.map((client) => <li key={client.id} className="flex items-center justify-between gap-2"><span>{client.name}</span><Status value={client.status} /></li>)}</ul></section>
      <section className={card}><h2 className="font-extrabold text-[#45464a]">Response trends</h2><p className="mt-1 text-sm text-slate-600">Fictional submissions by UTC date</p><ul className="mt-4 space-y-3 text-sm">{days.map((day) => {
        const count = demoResponses.filter((row) => row.submittedAt.startsWith(day)).length;
        return <li key={day} className="grid grid-cols-[auto_1fr_auto] items-center gap-3"><time dateTime={day}>{day}</time><span aria-hidden="true" className="h-2 rounded-full bg-[#e8f8fd]"><span className="block h-full rounded-full bg-[#007da9]" style={{ width: `${count / demoResponses.length * 100}%` }} /></span><span>{count}</span></li>;
      })}</ul></section>
    </div>
    <section className="space-y-3"><h2 className="text-lg font-extrabold text-[#45464a]">Recent responses</h2><ResponseTable records={demoResponses.slice(0, 3)} /></section>
    <section className={card}><h2 className="font-extrabold text-[#45464a]">Recent questionnaire activity</h2><ul className="mt-3 divide-y divide-slate-100 text-sm text-slate-700">{questionnaires.slice(0, 3).map((q) => {
      const version = q.versions[q.versions.length - 1];
      return <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><Link to={`/admin/questionnaires/${q.id}`}>{q.name}</Link><span>Version {version.number} · <Status value={version.status} /></span></li>;
    })}</ul></section>
    <details className={card}><summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-[#006184]">View the original clinical research table example</summary>{example}</details>
  </div>;
}

function Clients() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const rows = clients.filter((client) => `${client.id} ${client.name}`.toLowerCase().includes(query.trim().toLowerCase()) && (!status || status === client.status));
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <input className={control} aria-label="Search clients" placeholder="Search clients" value={query} onChange={(e) => setQuery(e.target.value)} />
      <select className={control} aria-label="Client status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option>Active</option><option>Inactive</option></select>
      <Disabled>Create client</Disabled>
    </div>
    <Table label="Fictional clients" columns={["Client ID", "Name", "Status", "Created", "Questionnaires", "Proposed actions"]} rows={rows.map((row) => [
      row.id, row.name, <Status value={row.status} />, row.created,
      <Link to={`/admin/questionnaires?client=${row.id}`}>View questionnaires</Link>,
      <div className="flex gap-2"><Disabled>Edit</Disabled><Disabled>{row.status === "Active" ? "Deactivate" : "Activate"}</Disabled></div>,
    ])} />
  </div>;
}

function Questionnaires({ initialClient }: { initialClient: string }) {
  const [client, setClient] = useState(initialClient);
  const [search, setSearch] = useState("");
  const records = questionnaires.filter((row) => (!client || row.clientId === client) && row.name.toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2"><input className={control} aria-label="Search questionnaires" placeholder="Search questionnaires" value={search} onChange={(e) => setSearch(e.target.value)} /><ClientFilter value={client} onChange={setClient} /><Disabled>Create questionnaire</Disabled></div>
    <Table label="Fictional questionnaires" columns={["ID", "Questionnaire", "Client", "Versions", "Details"]} rows={records.map((row) => [
      row.id, row.name, clientName(row.clientId), <div className="flex gap-2">{row.versions.map((v) => <Status key={v.number} value={v.status} />)}</div>,
      <Link to={`/admin/questionnaires/${row.id}`}>View details</Link>,
    ])} />
  </div>;
}

function QuestionnaireDetails({ id }: { id: string }) {
  const questionnaire = questionnaires.find((row) => row.id === id);
  const [versionNumber, setVersion] = useState(questionnaire?.versions.find((v) => v.status === "published")?.number ?? questionnaire?.versions[0]?.number);
  const [preview, setPreview] = useState(false);
  if (!questionnaire) return <div className={card}><p className="mb-4">No fictional questionnaire matches this ID.</p><Link to="/admin/questionnaires">Back to questionnaires</Link></div>;
  const version = questionnaire.versions.find((v) => v.number === versionNumber);
  return <div className="space-y-4">
    <section className={card}><h2 className="text-xl font-extrabold">{questionnaire.name}</h2><p className="mt-2 text-sm text-slate-600">{clientName(questionnaire.clientId)} · Demo questionnaire #{id}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3"><select className={control} aria-label="Version history" value={versionNumber} onChange={(e) => { setVersion(Number(e.target.value)); setPreview(false); }}>{questionnaire.versions.map((v) => <option key={v.number} value={v.number}>Version {v.number} · {v.status}</option>)}</select><button className={action} type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? "Hide preview" : "Preview sample"}</button></div>
      <p className="mt-4 text-sm text-slate-600">{version?.status === "published" ? "Published content is read-only. Changes require a new draft." : version?.status === "archived" ? "Archived content is read-only." : "This is a read-only prototype of the draft builder; changes are not saved."} Management operations await authenticated API endpoints.</p>
      <div className="mt-4 flex flex-wrap gap-2">{version?.status === "published" ? <><Disabled>Create new draft</Disabled><Disabled>Archive published version</Disabled></> : version?.status === "draft" ? <><Disabled>Add question</Disabled><Disabled>Reorder questions</Disabled><Disabled>Edit options</Disabled><Disabled>Publish draft</Disabled></> : null}</div>
    </section>
    <section className={card}><h2 className="font-extrabold">{preview ? "Read-only sample preview" : "Questionnaire builder · sample structure"}</h2><ol className="mt-3 list-decimal space-y-4 pl-5">{questionnaire.questions.map((q) => <li key={q.prompt} className="text-sm"><p className="font-semibold">{q.prompt}{preview && q.required && " *"}</p><p className="mt-1 text-slate-600">{q.type} · {q.required ? "Required" : "Optional"}{q.options ? ` · ${q.options.join(" / ")}` : ""}</p></li>)}</ol></section>
    <section className={card}><h2 className="font-extrabold">Design, media and embedding</h2><p className="mt-2 text-sm text-slate-600">Default Inside Edge styles. No sample media attached. Publishing, design and domain management are not connected.</p><div className="mt-4 flex flex-wrap gap-2"><Disabled>Edit design settings</Disabled><Disabled>Configure embed</Disabled><Link to="/demo/embedded">View simulated client embed</Link></div></section>
  </div>;
}

function ClientFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <select className={control} aria-label="Filter by client" value={value} onChange={(e) => onChange(e.target.value)}><option value="">All clients</option>{clients.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select>;
}

function Responses() {
  const [query, setQuery] = useState("");
  const [client, setClient] = useState("");
  const [questionnaire, setQuestionnaire] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState("");
  const rows = demoResponses.filter((row) => (!client || row.clientId === client) && (!questionnaire || row.questionnaireId === questionnaire) &&
    [row.id, clientName(row.clientId), questionnaireName(row.questionnaireId), row.domain, ...row.answers].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const selectedRow = rows.find((row) => row.id === selected);
  const pageCount = Math.max(1, Math.ceil(rows.length / 4));

  function exportCsv() {
    const fields = [["Response ID", "Questionnaire", "Version", "Client", "Domain", "Submitted at UTC", "Question", "Answer"], ...rows.flatMap((row) =>
      row.answers.map((answer, index) => [row.id, questionnaireName(row.questionnaireId), String(row.version), clientName(row.clientId), row.domain, row.submittedAt, questionnaires.find((q) => q.id === row.questionnaireId)?.questions[index]?.prompt ?? `Question ${index + 1}`, answer]))];
    const str = fields.map((record) => record.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([str], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inside-edge-fictional-responses.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <input className={control} aria-label="Search responses" placeholder="Search responses" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
      <ClientFilter value={client} onChange={(value) => { setClient(value); setPage(1); }} />
      <select className={control} aria-label="Filter by questionnaire" value={questionnaire} onChange={(e) => { setQuestionnaire(e.target.value); setPage(1); }}><option value="">All questionnaires</option>{questionnaires.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}</select>
      <button className={`${action} disabled:cursor-not-allowed disabled:opacity-60`} type="button" disabled={!rows.length} onClick={exportCsv}>Export fictional CSV</button>
    </div>
    <ResponseTable records={rows.slice((page - 1) * 4, page * 4)} onDetails={setSelected} />
    <div className="flex flex-wrap items-center gap-2 text-sm"><button type="button" className={control} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span role="status">Page {page} of {pageCount} · {rows.length} responses</span><button type="button" className={control} disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</button></div>
    {selectedRow && <section className={card} aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-extrabold">Response {selectedRow.id} · {questionnaireName(selectedRow.questionnaireId)}</h2><button className={action} onClick={() => setSelected("")}>Close details</button></div><dl className="mt-3 space-y-3 text-sm">{(questionnaires.find((q) => q.id === selectedRow.questionnaireId)?.questions ?? []).map((q, index) => <div key={q.prompt}><dt className="font-semibold">{q.prompt}</dt><dd className="mt-1 text-slate-600">{selectedRow.answers[index] ?? "Not answered"}</dd></div>)}</dl></section>}
  </div>;
}

const pendingPages: Record<string, [string, string, string]> = {
  domains: ["Allowed domains", "Review client and questionnaire domain assignments. Production cross-domain authorization is not implemented.", "Register domain"],
  users: ["Users and permissions", "Account listing and client-scoped permissions require authentication and authorization APIs.", "Invite user"],
  comments: ["Comments", "Questionnaire review threads will appear when authenticated comments are available.", "Add comment"],
  "deletion-requests": ["Deletion requests", "Deletion requests and approvals require an authenticated review workflow.", "Create request"],
  "audit-logs": ["Audit logs", "Audit history requires a protected, read-only retrieval endpoint.", "Export audit history"],
  settings: ["Settings", "The demo profile is not an authenticated account. Account and workspace preferences are not saved.", "Save settings"],
};

export function AdminPortal({ route, logo, example }: { route: string; logo: ReactNode; example: ReactNode }) {
  const [navigationOpen, setNavigationOpen] = useState<boolean | null>(null);
  const [, , area = "dashboard", id] = route.split("/");
  const active = area || "dashboard";
  const title = id && active === "questionnaires" ? "Questionnaire details" :
    groups.flatMap(([, entries]) => [...entries]).find(([key]) => key === active)?.[1] ?? pendingPages[active]?.[0] ?? "Page not found";
  if (area === "login") return <main className="grid min-h-screen place-items-center bg-[#f5fbfd] p-5">
    <section className={`${card} w-full max-w-lg p-7 sm:p-10`}>{logo}<p className="eyebrow mt-7">Administrator portal</p><h1 className="mt-3 text-3xl font-extrabold text-[#45464a]">Administrator sign-in</h1>
      <p className="mt-4 text-sm leading-6 text-slate-600">Authentication is not connected. Do not enter credentials. You can open a read-only workspace that contains fictional records only.</p>
      <div className="mt-5 flex flex-wrap gap-2"><Disabled>Sign in unavailable</Disabled><Link to="/admin/dashboard">Explore demo workspace</Link><Link to="/">Platform home</Link></div>
    </section>
  </main>;

  const initialClient = new URLSearchParams(window.location.hash.split("?")[1]).get("client") ?? "";
  const placeholder = pendingPages[active];
  return <div className="min-h-screen bg-[#f5f6f6] text-[#45464a]">
    <header className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-3">{logo}
        <button type="button" className={`${control} font-bold`} aria-controls="admin-navigation" aria-expanded={navigationOpen ?? undefined} onClick={() => setNavigationOpen(!(navigationOpen ?? window.matchMedia("(min-width: 1024px)").matches))}>Workspace menu</button>
      </div><details className="relative"><summary className={`${control} cursor-pointer font-bold`}>Demo account</summary><div className="absolute right-0 z-10 mt-2 grid min-w-44 gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"><Link to="/admin/settings">Settings</Link><Link to="/admin/login">Exit demo workspace</Link><Link to="/">Platform home</Link></div></details></div>
    </header>
    <div className="mx-auto flex max-w-[1600px] flex-col lg:flex-row">
      <aside id="admin-navigation" className={`${navigationOpen === null ? "hidden lg:block" : navigationOpen ? "block" : "hidden"} shrink-0 border-b border-slate-200 bg-white p-4 lg:w-60 lg:border-b-0 lg:border-r`}>
        <nav aria-label="Administrator workspace" className="flex flex-col gap-5">
          {groups.map(([name, links]) => <section key={name}><h2 className="px-3 text-sm font-extrabold text-slate-600">{name}</h2><ul className="mt-2 space-y-1">{links.map(([key, label]) => <li key={key}><a href={`#/admin/${key}`} aria-current={active === key ? "page" : undefined} className={`flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold ${active === key ? "bg-[#e8f8fd] text-[#006184]" : "hover:bg-slate-50"}`}>{label}</a></li>)}</ul></section>)}
          <section className="border-t border-slate-200 pt-4"><p className="px-3 text-sm font-bold">Demo user</p><a href="#/admin/settings" aria-current={active === "settings" ? "page" : undefined} className="mt-1 flex min-h-11 items-center px-3 text-sm font-semibold text-[#006184]">Settings &amp; profile</a></section>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-7">
        <div className="mb-6"><p className="eyebrow">Administrator workspace · Demo only</p><h1 className="mt-3 text-3xl font-extrabold tracking-tight">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-600">Fictional records only. Authentication and administration APIs are not connected; live submissions never appear here.</p></div>
        {active === "dashboard" ? <Overview example={example} /> : active === "clients" ? <Clients /> :
          active === "questionnaires" ? id ? <QuestionnaireDetails key={id} id={id} /> : <Questionnaires key={initialClient} initialClient={initialClient} /> :
          active === "responses" ? <Responses /> : placeholder ? <section className={card}><h2 className="font-extrabold">Awaiting backend integration</h2><p className="mb-4 mt-2 text-sm text-slate-600">{placeholder[1]}</p><Disabled>{placeholder[2]}</Disabled></section> : <Link to="/admin/dashboard">Return to overview</Link>}
      </main>
    </div>
  </div>;
}
