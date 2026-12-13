"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { SECTIONS } from "@/lib/admin-content";

export type SaveState = { error?: string };

export async function saveItem(
  section: string,
  key: string,
  _previous: SaveState,
  form: FormData,
): Promise<SaveState> {
  const { supabase } = await requireAdmin();
  if (!Object.hasOwn(SECTIONS, section)) return { error: "Unknown section." };
  const config = SECTIONS[section];
  const row: Record<string, string | number | string[]> = {};

  for (const field of config.fields) {
    const value = String(form.get(field.name) ?? "").trim();
    if (!value) return { error: `${field.label} is required.` };

    if (field.type === "number") {
      const n = Number(value);
      if (!Number.isInteger(n) || n < field.min! || n > field.max!)
        return { error: `${field.label} must be from ${field.min} to ${field.max}.` };
      row[field.name] = n;
    } else if (field.type === "list") {
      row[field.name] = value.split("\n").map((v) => v.trim()).filter(Boolean);
    } else {
      // next/image rejects hosts that next.config.ts doesn't list.
      const allowed = [
        "https://images.unsplash.com/",
        `${process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")}/storage/v1/object/public/media/`,
      ];
      if (field.type === "image" && !allowed.some((start) => value.startsWith(start)))
        return { error: "Upload a photo, or use an https://images.unsplash.com/ address." };
      row[field.name] = value;
    }
  }

  const isNew = key === "new";
  if (isNew && config.key === "slug") {
    // The slug is the page address, so it is set once and never changes.
    const slug = String(row[config.titleField])
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug || slug === "new") return { error: "Choose a different name." };
    row.slug = slug;
  }

  const table = supabase.from(section);
  const { data, error } = await (isNew
    ? table.insert(row).select()
    : table.update(row).eq(config.key, key).select());

  if (error?.code === "23505") return { error: "One with that name already exists." };
  if (error || !data?.length) {
    console.error("Content save failed:", error?.message);
    return { error: "Couldn’t save. Check the server log for the reason." };
  }

  revalidatePath("/", "layout");
  redirect(`/admin/content/${section}?result=saved`);
}

export async function removeItem(section: string, key: string) {
  const { supabase } = await requireAdmin();
  if (!Object.hasOwn(SECTIONS, section)) redirect("/admin");

  const { data, error } = await supabase
    .from(section)
    .delete()
    .eq(SECTIONS[section].key, key)
    .select();

  if (error || !data?.length) redirect(`/admin/content/${section}?result=failed`);

  revalidatePath("/", "layout");
  redirect(`/admin/content/${section}?result=deleted`);
}
