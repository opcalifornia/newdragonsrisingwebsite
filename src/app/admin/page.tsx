import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth/dal";
import { getDatabaseStatus } from "@/lib/db/client";
import { countLeadsByKind, countLeadsByLocation, listLeads, type Lead } from "@/lib/db/leads";
import { getAllLocations, getLocation, isLocationSlug } from "@/lib/data/locations";
import { listRecentEnrollments } from "@/lib/db/enrollments";
import { listRecentOrders } from "@/lib/db/orders";
import { listRankTests } from "@/lib/db/rank-tests";
import { countChallengeSubscribers } from "@/lib/db/challenge";
import { countUsers } from "@/lib/db/users";
import { getModuleBySlug } from "@/lib/data/modules";
import { getContentGaps, getEnvChecks } from "@/lib/setup-status";
import { showSampleData } from "@/lib/sample-data";
import { reviewRankTestAction, setLeadStatusAction } from "@/app/actions/admin";

export const metadata: Metadata = { title: "Owner Dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const KIND_LABELS: Record<string, string> = {
  trial: "Free lessons",
  "trial-class": "Trial class",
  contact: "Contact",
  booking: "Booking",
  affiliate: "Affiliate school",
  instructor: "Instructor certification",
  "host-seminar": "Host a seminar",
  seminar: "Seminar signup",
};

function LeadTable({ caption, leads }: { caption: string; leads: Lead[] }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[50rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-xs uppercase tracking-wider text-text-muted">
          <tr>
            {["When", "Type", "Location", "Who", "Details", "Status"].map((h) => (
              <th key={h} scope="col" className="border-b border-white/10 px-3 py-2 font-normal">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="align-top">
              <td className="whitespace-nowrap border-b border-white/5 px-3 py-3 text-text-muted">{when(lead.createdAt)}</td>
              <td className="whitespace-nowrap border-b border-white/5 px-3 py-3 text-gold-core">{KIND_LABELS[lead.kind] ?? lead.kind}</td>
              <td className="whitespace-nowrap border-b border-white/5 px-3 py-3 text-text-body">
                {lead.location ? getLocation(lead.location).city : <span className="text-text-muted">Online</span>}
              </td>
              <td className="border-b border-white/5 px-3 py-3">
                <span className="block text-white">{lead.name ?? "—"}</span>
                {lead.email && (
                  <a href={`mailto:${lead.email}`} className="block text-text-body underline hover:text-white">{lead.email}</a>
                )}
                {lead.phone && (
                  <a href={`tel:${lead.phone}`} className="block text-text-body hover:text-white">{lead.phone}</a>
                )}
              </td>
              <td className="border-b border-white/5 px-3 py-3 text-text-body">
                {Object.entries(lead.payload).map(([key, value]) => (
                  <span key={key} className="block">
                    <span className="text-text-muted">{key}:</span> {value}
                  </span>
                ))}
              </td>
              <td className="border-b border-white/5 px-3 py-3">
                <form action={setLeadStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={lead.id} />
                  <label className="sr-only" htmlFor={`status-${lead.id}`}>Status for {lead.name ?? "lead"}</label>
                  <select
                    id={`status-${lead.id}`}
                    name="status"
                    defaultValue={lead.status}
                    className="rounded-sm border border-surface-border bg-black px-2 py-1 text-white"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button type="submit" className="rounded-sm border border-white/20 px-2 py-1 text-xs text-white hover:border-white">
                    Save
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Section({ id, title, count, children }: { id: string; title: string; count?: number; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="mt-14">
      <h2 id={`${id}-heading`} className="font-display text-2xl text-white">
        {title}
        {count !== undefined && <span className="ml-3 text-base text-text-muted">{count}</span>}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-sm border border-dashed border-white/15 p-5 text-sm text-text-muted">{children}</p>
);

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  // The proxy only checks that a session exists; the role is checked here, against the database.
  const user = await getUser();
  if (user?.role !== "admin") notFound();

  // ?location=sacramento narrows both lead tables to one city's signups.
  const asked = (await searchParams).location;
  const filter = isLocationSlug(asked) ? asked : undefined;

  const db = await getDatabaseStatus();
  const env = getEnvChecks();
  const gaps = getContentGaps();

  const [trialLeads, otherLeads, leadCounts, locationCounts, enrollments, orders, tests, subscribers, users] = db.error
    ? [[], [], {} as Record<string, number>, {} as Awaited<ReturnType<typeof countLeadsByLocation>>, [], [], [], 0, 0]
    : await Promise.all([
        listLeads({ kinds: ["trial", "trial-class"], location: filter }),
        listLeads({ kinds: ["contact", "booking", "affiliate", "instructor", "host-seminar", "seminar"], location: filter }),
        countLeadsByKind(),
        countLeadsByLocation(),
        listRecentEnrollments(),
        listRecentOrders(),
        listRankTests(),
        countChallengeSubscribers(),
        countUsers(),
      ]);

  const missingRequired = env.filter((e) => e.required && !e.set);
  const pendingTests = tests.filter((t) => t.status === "submitted");
  const stats = [
    ["Free-lesson signups", leadCounts.trial ?? 0],
    ["Trial class requests", leadCounts["trial-class"] ?? 0],
    ["In the challenge", subscribers],
    ["Accounts", users],
    ["Enrollments", enrollments.length],
    ["Orders", orders.length],
  ] as const;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">Owner dashboard</p>
      <h1 className="mt-3 font-display text-4xl text-white">New Dragons Rising</h1>
      <p className="mt-2 text-sm text-text-muted">Signed in as {user.email}. Times are Pacific.</p>

      <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-sm border border-white/10 bg-surface p-4">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="mt-1 font-display text-3xl text-white tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <Section id="setup" title="Setup" count={missingRequired.length + (db.kind === "embedded" ? 0 : db.pending.length)}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-sm border border-white/10 p-5">
            <h3 className="text-white">Environment variables</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {env.map((e) => (
                <li key={e.name} className="flex gap-3">
                  <span
                    className={`mt-0.5 shrink-0 self-start rounded-full px-2 py-0.5 text-[11px] ${
                      e.set
                        ? "bg-gold-core/15 text-gold-highlight"
                        : e.required
                          ? "bg-red-core/20 text-red-highlight"
                          : "bg-white/10 text-text-muted"
                    }`}
                  >
                    {e.set ? "Set" : e.required ? "Missing" : "Optional"}
                  </span>
                  <span className="min-w-0">
                    <code className="break-all text-white">{e.name}</code>
                    <span className="block text-text-muted">{e.purpose}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <div className="rounded-sm border border-white/10 p-5">
              <h3 className="text-white">Database</h3>
              <p className={`mt-3 text-sm ${db.kind === "postgres" && !db.error ? "text-gold-highlight" : "text-red-highlight"}`}>
                {db.error
                  ? `Could not connect: ${db.error}`
                  : db.kind === "postgres"
                    ? "Connected to Postgres."
                    : "Running on the embedded development database. Nothing here survives a deploy — set DATABASE_URL."}
              </p>
              <p className="mt-2 text-sm text-text-muted">
                Migrations applied: {db.migrations.length ? db.migrations.join(", ") : "none"}
                {db.pending.length > 0 && (
                  <span className="block text-red-highlight">
                    Pending: {db.pending.join(", ")} — run <code>npm run db:migrate</code>
                  </span>
                )}
              </p>
            </div>
            <div className="rounded-sm border border-white/10 p-5">
              <h3 className="text-white">Sample data</h3>
              <p className="mt-3 text-sm text-text-muted">
                {showSampleData
                  ? "Shown on this deployment, each item badged “Sample”. It is filtered out automatically on the production deploy."
                  : "Hidden on this deployment."}
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section id="content" title="Still needed from you" count={gaps.length}>
        {gaps.length === 0 ? (
          <Empty>Nothing outstanding.</Empty>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Content the site is waiting on</caption>
              <thead className="text-xs uppercase tracking-wider text-text-muted">
                <tr>
                  {["What", "Right now", "Where it goes"].map((h) => (
                    <th key={h} scope="col" className="border-b border-white/10 px-3 py-2 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gaps.map((gap) => (
                  <tr key={gap.item}>
                    <td className="border-b border-white/5 px-3 py-2.5 text-white">{gap.item}</td>
                    <td className="border-b border-white/5 px-3 py-2.5 text-text-body">{gap.state}</td>
                    <td className="border-b border-white/5 px-3 py-2.5"><code className="text-text-muted">{gap.file}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <nav aria-label="Filter leads by location" className="mt-14 flex flex-wrap items-center gap-2 text-sm">
        <span className="mr-2 text-xs uppercase tracking-[0.2em] text-text-muted">Leads for</span>
        {[
          { href: "/admin#trials", label: "Everyone", active: !filter, count: undefined as number | undefined },
          ...getAllLocations().map((location) => ({
            href: `/admin?location=${location.slug}#trials`,
            label: location.city,
            active: filter === location.slug,
            count: locationCounts[location.slug] ?? 0,
          })),
        ].map((chip) => (
          <Link
            key={chip.label}
            href={chip.href}
            aria-current={chip.active ? "true" : undefined}
            className={`rounded-full border px-4 py-1.5 ${
              chip.active ? "border-gold-core bg-gold-core/15 text-white" : "border-white/15 text-text-body hover:border-white/40 hover:text-white"
            }`}
          >
            {chip.label}
            {chip.count !== undefined && <span className="ml-2 tabular-nums text-text-muted">{chip.count}</span>}
          </Link>
        ))}
      </nav>
      {filter && (
        <p className="mt-3 text-sm text-text-muted">
          Showing only {getLocation(filter).city} signups. Free online lessons and other leads not tied to a city are hidden.
        </p>
      )}

      <Section id="trials" title="Trial signups" count={trialLeads.length}>
        {trialLeads.length === 0 ? (
          <Empty>No one has signed up for free lessons or a trial class yet.</Empty>
        ) : (
          <LeadTable caption="Free-lesson and trial-class signups" leads={trialLeads} />
        )}
      </Section>

      <Section id="tests" title="Rank tests to review" count={pendingTests.length}>
        {tests.length === 0 ? (
          <Empty>No tests submitted yet.</Empty>
        ) : (
          <ul className="space-y-4">
            {tests.map((test) => (
              <li key={test.id} className="rounded-sm border border-white/10 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-white">
                    {test.name} <span className="text-text-muted">· {test.email}</span>
                  </p>
                  <p className="text-sm text-text-muted">{when(test.createdAt)}</p>
                </div>
                <p className="mt-1 text-sm text-gold-core">
                  {getModuleBySlug(test.moduleSlug)?.title ?? test.moduleSlug} ·{" "}
                  {test.mode === "video" ? "Video" : "In person"} · {test.status}
                </p>
                {test.videoUrl && (
                  <a href={test.videoUrl} rel="noopener noreferrer" target="_blank" className="mt-2 inline-block text-sm text-white underline hover:text-gold-highlight">
                    Open the video
                  </a>
                )}
                {test.notes && <p className="mt-2 text-sm text-text-body">{test.notes}</p>}
                <form action={reviewRankTestAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <input type="hidden" name="id" value={test.id} />
                  <div className="flex-1">
                    <label htmlFor={`notes-${test.id}`} className="text-xs text-text-muted">Notes to the student</label>
                    <textarea
                      id={`notes-${test.id}`}
                      name="notes"
                      rows={2}
                      defaultValue={test.reviewerNotes ?? ""}
                      className="mt-1 w-full rounded-sm border border-surface-border bg-black px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <button name="status" value="passed" className="rounded-sm border border-gold-core px-4 py-2 text-sm text-gold-highlight hover:bg-gold-core hover:text-black">
                    Pass
                  </button>
                  <button name="status" value="needs-work" className="rounded-sm border border-white/25 px-4 py-2 text-sm text-white hover:border-white">
                    Needs work
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section id="leads" title="Other leads" count={otherLeads.length}>
        {otherLeads.length === 0 ? (
          <Empty>No contact, booking, affiliate or seminar inquiries yet.</Empty>
        ) : (
          <LeadTable caption="Contact, booking, affiliate and seminar leads" leads={otherLeads} />
        )}
      </Section>

      <Section id="enrollments" title="Enrollments" count={enrollments.length}>
        {enrollments.length === 0 ? (
          <Empty>No enrollments yet.</Empty>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Recent enrollments</caption>
              <thead className="text-xs uppercase tracking-wider text-text-muted">
                <tr>
                  {["When", "Student", "Course", "Lessons done", "Completed"].map((h) => (
                    <th key={h} scope="col" className="border-b border-white/10 px-3 py-2 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enrollments.map((e) => (
                  <tr key={`${e.userId}-${e.moduleSlug}`}>
                    <td className="whitespace-nowrap border-b border-white/5 px-3 py-2.5 text-text-muted">{when(e.enrolledAt)}</td>
                    <td className="border-b border-white/5 px-3 py-2.5 text-white">
                      {e.name} <span className="text-text-muted">· {e.email}</span>
                    </td>
                    <td className="border-b border-white/5 px-3 py-2.5 text-text-body">{getModuleBySlug(e.moduleSlug)?.title ?? e.moduleSlug}</td>
                    <td className="border-b border-white/5 px-3 py-2.5 tabular-nums text-text-body">{e.completedLessonIds.length}</td>
                    <td className="border-b border-white/5 px-3 py-2.5 text-text-body">{e.completedAt ? when(e.completedAt) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section id="orders" title="Orders" count={orders.length}>
        {orders.length === 0 ? (
          <Empty>No orders yet. Orders are recorded by the Stripe webhook after payment.</Empty>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Recent orders</caption>
              <thead className="text-xs uppercase tracking-wider text-text-muted">
                <tr>
                  {["When", "Items", "Total"].map((h) => (
                    <th key={h} scope="col" className="border-b border-white/10 px-3 py-2 font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="whitespace-nowrap border-b border-white/5 px-3 py-2.5 text-text-muted">{when(order.createdAt)}</td>
                    <td className="border-b border-white/5 px-3 py-2.5 text-text-body">
                      {order.items.map((item, i) => (
                        <span key={i} className="block">
                          {item.name}
                          {item.variant ? ` (${item.variant})` : ""} × {item.quantity}
                        </span>
                      ))}
                    </td>
                    <td className="border-b border-white/5 px-3 py-2.5 tabular-nums text-white">${order.totalUsd.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
