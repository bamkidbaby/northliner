import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { requireAdmin } from "@/lib/admin";
import { SECTIONS } from "@/lib/admin-content";

export default async function SectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { supabase, user } = await requireAdmin();
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  const config = SECTIONS[section];
  const { result } = await searchParams;
  const { data, error } = await supabase.from(section).select("*").order("sort_order");

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="page-shell py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="display-text text-4xl sm:text-5xl">{config.label}</h1>
          <Link href={`/admin/content/${section}/new`} className="flex items-center gap-2 bg-black px-5 py-3 text-sm font-semibold text-white">
            <Plus size={16} aria-hidden /> Add {config.singular}
          </Link>
        </div>

        {result && (
          <p role="status" className="mt-6 text-sm">
            {result === "failed" ? "That didn’t work. Try again." : `Item ${result === "deleted" ? "deleted" : "saved"}.`}
          </p>
        )}

        {error ? (
          <p role="alert" className="mt-8 text-red-700">Couldn’t load. Refresh to try again.</p>
        ) : !data.length ? (
          <p className="mt-8 text-zinc-500">Nothing here yet. Add your first {config.singular}.</p>
        ) : (
          <ul className="mt-8 border-t border-black">
            {data.map((item) => (
              <li key={item[config.key]} className="border-b border-zinc-200">
                <Link href={`/admin/content/${section}/${item[config.key]}`} className="flex items-center justify-between gap-4 py-5 hover:bg-zinc-50">
                  <span className="font-semibold">{item[config.titleField]}</span>
                  <span className="flex items-center gap-2 text-sm"><Pencil size={16} aria-hidden /> Edit</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
