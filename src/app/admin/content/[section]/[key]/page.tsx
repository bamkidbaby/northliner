import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ContentForm } from "@/components/admin/ContentForm";
import { requireAdmin } from "@/lib/admin";
import { SECTIONS } from "@/lib/admin-content";
import { removeItem, saveItem } from "../../actions";

export default async function ItemPage({
  params,
}: {
  params: Promise<{ section: string; key: string }>;
}) {
  const { supabase, user } = await requireAdmin();
  const { section, key } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  const config = SECTIONS[section];
  const isNew = key === "new";

  let item: Record<string, unknown> = {};
  if (!isNew) {
    const { data } = await supabase.from(section).select("*").eq(config.key, key).maybeSingle();
    if (!data) notFound();
    item = data;
  }

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="page-shell max-w-3xl py-10">
        <Link href={`/admin/content/${section}`} className="inline-flex items-center gap-2 text-sm">
          <ArrowLeft size={16} aria-hidden /> Back to {config.label.toLowerCase()}
        </Link>
        <h1 className="display-text mt-6 text-4xl">
          {isNew ? `Add ${config.singular}` : String(item[config.titleField])}
        </h1>

        <ContentForm fields={config.fields} item={item} action={saveItem.bind(null, section, key)} />

        {!isNew && (
          <details className="mt-10 border-t border-zinc-200 pt-6 text-sm">
            <summary className="cursor-pointer text-red-700">Delete this {config.singular}</summary>
            <form action={removeItem.bind(null, section, key)} className="mt-4">
              <p>This removes it from the website and can’t be undone.</p>
              <button className="mt-3 flex items-center gap-2 bg-red-700 px-5 py-3 font-semibold text-white">
                <Trash2 size={16} aria-hidden /> Delete permanently
              </button>
            </form>
          </details>
        )}
      </main>
    </>
  );
}
