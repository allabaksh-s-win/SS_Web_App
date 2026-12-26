import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { dbConfigured, formatDate } from "@/lib/leads";
import {
  getClient, listActivities, listClientOptions, listClientProjects, listContacts,
  type Activity, type Contact, type Project,
} from "@/lib/crm";
import {
  createContactAction, createProjectAction, deleteContactAction, updateClientAction, updateContactAction,
} from "../../crm-actions";
import { AdminHeader, DbNotice, Field, SavedErrorNotices, StatusBadge } from "../../components";
import { ActivityForm, ActivityList, ClientFields, ContactLinks, ProjectFields, ProjectRow } from "../../crm-forms";

export const metadata: Metadata = { title: "Admin — Client", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ClientDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { id: idRaw } = await params;
  const { saved, error } = await searchParams;
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) notFound();

  let client = null;
  let contacts: Contact[] = []; let projects: Project[] = []; let activities: Activity[] = [];
  let clientOptions: Array<{ id: number; name: string; company: string | null }> = [];
  let dbError = !dbConfigured();
  if (!dbError) {
    try {
      client = await getClient(id);
      if (client) {
        [contacts, projects, activities, clientOptions] = await Promise.all([
          listContacts(id), listClientProjects(id), listActivities({ clientId: id }), listClientOptions(),
        ]);
      }
    } catch { dbError = true; }
  }
  if (!dbError && !client) notFound();
  const back = `/admin/clients/${id}`;

  return (
    <section className="shell py-12 md:py-16">
      <AdminHeader active="clients" title="Client" accent="detail" subtitle="Contacts, projects, notes and follow-ups for this client." />
      <Link href="/admin/clients" className="mt-6 inline-block text-sm font-bold text-brand-cyan hover:text-white">← All clients</Link>
      <SavedErrorNotices saved={saved} error={error} />
      {dbError || !client ? <DbNotice /> : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <div className="glass rounded-3xl p-7 sm:p-9">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">{client.company || client.name}</h2>
                  <p className="mt-1 text-sm text-mist">{client.name} · client since {formatDate(client.created_at)}</p>
                </div>
                <StatusBadge status={client.status} />
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                <Field label="Email">{client.email
                  ? <a className="text-brand-cyan hover:text-white" href={`mailto:${client.email}`}>{client.email}</a> : "—"}</Field>
                <Field label="WhatsApp">{client.whatsapp}</Field>
                <Field label="Country">{client.country}</Field>
              </dl>
              {client.notes && (
                <p className="mt-7 whitespace-pre-wrap rounded-2xl border border-white/10 bg-ink-2/70 p-5 text-sm leading-relaxed text-frost">{client.notes}</p>
              )}
              <div className="mt-7"><ContactLinks email={client.email} whatsapp={client.whatsapp} name={client.name} /></div>
              <details className="mt-8 border-t border-white/10 pt-6">
                <summary className="cursor-pointer font-extrabold text-white">Edit client</summary>
                <form action={updateClientAction} className="mt-5 space-y-4">
                  <input type="hidden" name="clientId" value={client.id} />
                  <ClientFields client={client} />
                  <button type="submit" className="btn-primary !px-7 !py-3">Save client</button>
                  <p className="text-xs text-mist">To archive a client, set status to inactive — clients are never deleted.</p>
                </form>
              </details>
            </div>

            <div className="glass rounded-3xl p-7 sm:p-9">
              <h3 className="text-lg font-extrabold text-white">Contacts</h3>
              <ul className="mt-5 space-y-4">
                {contacts.map((ct) => (
                  <li key={ct.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-white">{ct.name}{ct.role ? <span className="text-mist"> · {ct.role}</span> : null}</p>
                        <p className="mt-1 text-sm text-mist">
                          {ct.email && <a className="text-brand-cyan hover:text-white" href={`mailto:${ct.email}`}>{ct.email}</a>}
                          {ct.email && ct.whatsapp ? " · " : ""}{ct.whatsapp || ""}
                        </p>
                      </div>
                      {ct.whatsapp?.replace(/\D/g, "") && (
                        <a className="text-sm font-bold text-brand-cyan hover:text-white" target="_blank" rel="noreferrer"
                          href={`https://wa.me/${ct.whatsapp.replace(/\D/g, "")}`}>WhatsApp</a>
                      )}
                    </div>
                    <details className="mt-4">
                      <summary className="cursor-pointer text-sm font-bold text-mist hover:text-white">Edit / delete contact</summary>
                      <form action={updateContactAction} className="mt-4 grid gap-3 sm:grid-cols-2">
                        <input type="hidden" name="clientId" value={client.id} />
                        <input type="hidden" name="contactId" value={ct.id} />
                        <div><label className="label" htmlFor={`ct-name-${ct.id}`}>Name *</label>
                          <input className="input" id={`ct-name-${ct.id}`} name="name" required maxLength={160} defaultValue={ct.name} /></div>
                        <div><label className="label" htmlFor={`ct-role-${ct.id}`}>Role</label>
                          <input className="input" id={`ct-role-${ct.id}`} name="role" maxLength={120} defaultValue={ct.role || ""} /></div>
                        <div><label className="label" htmlFor={`ct-email-${ct.id}`}>Email</label>
                          <input className="input" id={`ct-email-${ct.id}`} name="email" type="email" maxLength={200} defaultValue={ct.email || ""} /></div>
                        <div><label className="label" htmlFor={`ct-wa-${ct.id}`}>WhatsApp</label>
                          <input className="input" id={`ct-wa-${ct.id}`} name="whatsapp" maxLength={40} defaultValue={ct.whatsapp || ""} /></div>
                        <button type="submit" className="btn-ghost !py-2.5 sm:col-span-2">Save contact</button>
                      </form>
                      <form action={deleteContactAction} className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                        <input type="hidden" name="clientId" value={client.id} />
                        <input type="hidden" name="contactId" value={ct.id} />
                        <label className="flex items-center gap-2 text-sm text-mist">
                          <input type="checkbox" name="confirm" value="yes" className="h-4 w-4 accent-orange-500" />
                          Confirm delete
                        </label>
                        <button type="submit" className="text-sm font-bold text-rose-300 hover:text-rose-100">Delete contact</button>
                      </form>
                    </details>
                  </li>
                ))}
                {contacts.length === 0 && <li className="text-sm text-mist">No contacts yet.</li>}
              </ul>
              <details className="mt-6 border-t border-white/10 pt-6">
                <summary className="cursor-pointer font-extrabold text-white">+ Add contact</summary>
                <form action={createContactAction} className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="clientId" value={client.id} />
                  <div><label className="label" htmlFor="new-ct-name">Name *</label>
                    <input className="input" id="new-ct-name" name="name" required maxLength={160} /></div>
                  <div><label className="label" htmlFor="new-ct-role">Role</label>
                    <input className="input" id="new-ct-role" name="role" maxLength={120} /></div>
                  <div><label className="label" htmlFor="new-ct-email">Email</label>
                    <input className="input" id="new-ct-email" name="email" type="email" maxLength={200} /></div>
                  <div><label className="label" htmlFor="new-ct-wa">WhatsApp</label>
                    <input className="input" id="new-ct-wa" name="whatsapp" maxLength={40} placeholder="+91…" /></div>
                  <button type="submit" className="btn-primary !py-3 sm:col-span-2">Add contact</button>
                </form>
              </details>
            </div>

            <div className="glass overflow-x-auto rounded-3xl">
              <h3 className="px-7 pt-7 text-lg font-extrabold text-white">Projects</h3>
              <table className="mt-3 w-full min-w-[520px] text-left">
                <thead><tr className="text-[11px] font-bold uppercase tracking-wider text-mist">
                  <th className="px-4 py-3">Project</th>
                  <th className="hidden px-4 py-3 md:table-cell">Client</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Payments</th>
                  <th className="hidden px-4 py-3 lg:table-cell">Next milestone</th>
                </tr></thead>
                <tbody>
                  {projects.map((p) => <ProjectRow key={p.id} project={p} />)}
                  {projects.length === 0 && (
                    <tr className="border-t border-white/10"><td colSpan={5} className="px-4 py-8 text-center text-sm text-mist">
                      No projects for this client yet.
                    </td></tr>
                  )}
                </tbody>
              </table>
              <details className="border-t border-white/10 p-7">
                <summary className="cursor-pointer font-extrabold text-white">+ Add project for this client</summary>
                <form action={createProjectAction} className="mt-5 space-y-4">
                  <ProjectFields clients={clientOptions} presetClientId={client.id} />
                  <button type="submit" className="btn-primary !px-7 !py-3">Add project</button>
                </form>
              </details>
            </div>
          </div>

          <div className="glass h-fit rounded-3xl p-7">
            <h3 className="text-lg font-extrabold text-white">Notes &amp; activities</h3>
            <ActivityForm returnTo={back} clientId={client.id} />
            <ActivityList activities={activities} returnTo={back} />
          </div>
        </div>
      )}
    </section>
  );
}
