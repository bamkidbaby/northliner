import { AdminHeader } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { setDriverActive } from "./actions";
import { DriverForm } from "./DriverForm";

export default async function DriversPage() {
  const { supabase, user } = await requireAdmin();
  const { data: drivers, error } = await supabase
    .from("drivers")
    .select("id, full_name, phone, active")
    .order("full_name");

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="page-shell py-12">
        <p className="eyebrow text-zinc-500">Operations</p>
        <h1 className="display-text mt-3 text-4xl sm:text-5xl">Drivers.</h1>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          {error ? (
            <p role="alert" className="text-red-700">Drivers couldn’t load. Refresh to try again.</p>
          ) : !drivers.length ? (
            <p>No drivers yet.</p>
          ) : (
            <ul className="h-fit border-t border-black">
              {drivers.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 py-4 text-sm">
                  <span>
                    <span className="block text-base font-semibold">{d.full_name}</span>
                    <span className="text-zinc-500">{d.phone ?? "No phone"} · {d.active ? "Active" : "Inactive"}</span>
                  </span>
                  <form action={setDriverActive.bind(null, d.id, !d.active)}>
                    <button className="border border-black px-4 py-2 font-semibold hover:bg-black hover:text-white">
                      {d.active ? "Deactivate" : "Reactivate"}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <aside className="h-fit border border-zinc-200 p-6">
            <h2 className="display-text text-xl">Add a driver</h2>
            <DriverForm />
          </aside>
        </div>
      </main>
    </>
  );
}
