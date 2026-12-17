import type { Metadata } from "next";
import Link from "next/link";
import { verifySession, getUser } from "@/lib/auth/dal";
import { logout } from "@/app/actions/auth";
import { RattanDivider } from "@/components/ui/rattan-divider";
import { getEnrollmentsForUser, computeProgress } from "@/lib/db/enrollments";
import { getSubscription } from "@/lib/db/subscriptions";
import { getOrdersForUser } from "@/lib/db/orders";
import { getModuleBySlug } from "@/lib/data/modules";

export const metadata: Metadata = { title: "My Account" };

const roleLabels = {
  student: "Student",
  instructor: "Instructor",
  admin: "Administrator",
} as const;

export default async function AccountPage() {
  // Redirects to /login if there is no session — see src/lib/auth/dal.ts
  const session = await verifySession();
  const user = await getUser();

  const enrollments = await getEnrollmentsForUser(session.userId);
  const enrolledModules = enrollments
    .map((e) => {
      const m = getModuleBySlug(e.moduleSlug);
      if (!m) return null;
      const totalLessons = m.curriculum.flatMap((u) => u.lessons).length;
      return { module: m, progress: computeProgress(e, totalLessons), completedAt: e.completedAt };
    })
    .filter((x) => x !== null);

  const subscription = await getSubscription(session.userId);

  const orders = await getOrdersForUser(session.userId);

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-red-highlight">
            {roleLabels[session.role]}
          </p>
          <h1 className="mt-2 font-display text-3xl text-white sm:text-4xl">
            Welcome, {session.name}
          </h1>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-sm border border-surface-border px-4 py-2 text-sm text-text-body hover:border-white/40"
          >
            Log Out
          </button>
        </form>
      </div>

      {user && (
        <p className="mt-2 text-sm text-text-muted">{user.email}</p>
      )}

      <RattanDivider className="my-12" />

      <section>
        <h2 className="font-display text-2xl text-white">My Training</h2>

        {enrolledModules.length === 0 ? (
          <p className="mt-6 text-text-muted">
            You&rsquo;re not enrolled in any training modules yet.{" "}
            <Link href="/academy" className="text-white underline underline-offset-4">
              Browse the Academy
            </Link>
            .
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {enrolledModules.map(({ module: m, progress, completedAt }) => (
              <div key={m.slug} className="rounded-sm border border-surface-border p-5">
                <div className="flex items-center justify-between">
                  <Link href={`/modules/${m.slug}`} className="text-white hover:text-gold-highlight">
                    {m.title}
                  </Link>
                  <p className="text-sm text-text-muted">{progress}%</p>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-border">
                  <div className="h-full rounded-full bg-red-fill" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <Link href={`/modules/${m.slug}`} className="text-text-body underline hover:text-white">
                    Continue
                  </Link>
                  <Link href={`/academy/testing?course=${m.slug}`} className="text-text-body underline hover:text-white">
                    Test for rank
                  </Link>
                  {completedAt && (
                    <Link href={`/account/certificates/${m.slug}`} className="text-gold-highlight underline hover:text-white">
                      Certificate of completion
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {subscription && (
          <p className="mt-4 text-sm text-gold-core">
            All-access: {subscription.plan === "monthly" ? "monthly" : "paid in full"} · {subscription.status}
          </p>
        )}
      </section>

      <RattanDivider className="my-12" />

      <section>
        <h2 className="font-display text-2xl text-white">Order History</h2>
        {orders.length === 0 ? (
          <p className="mt-6 text-text-muted">No orders yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-sm border border-surface-border p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-muted">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-white">${order.totalUsd}</span>
                </div>
                <ul className="mt-2 space-y-1 text-sm text-text-body">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      {item.name}
                      {item.variant ? ` (${item.variant})` : ""} × {item.quantity}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      {session.role === "admin" && (
        <>
          <RattanDivider className="my-12" />
          <section>
            <h2 className="font-display text-2xl text-white">Owner</h2>
            <Link
              href="/admin"
              className="mt-4 inline-block rounded-sm border border-gold-core px-5 py-2.5 text-sm text-gold-highlight hover:bg-gold-core hover:text-black"
            >
              Open the dashboard
            </Link>
          </section>
        </>
      )}
    </div>
  );
}
