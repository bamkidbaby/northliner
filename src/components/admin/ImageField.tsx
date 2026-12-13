"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { LoaderCircle, Upload } from "lucide-react";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function ImageField({
  name,
  initial,
  onBusy,
}: {
  name: string;
  initial: string;
  onBusy: (busy: boolean) => void;
}) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!TYPES[file.type] || file.size > 5 * 1024 * 1024) {
      setMessage("Choose a JPG, PNG or WebP photo under 5 MB.");
      input.value = "";
      return;
    }

    setBusy(true);
    onBusy(true);
    setMessage("");

    // Goes straight to Storage, so Server Action size limits don't apply.
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
    const path = `${crypto.randomUUID()}.${TYPES[file.type]}`;
    const { error } = await supabase.storage.from("media").upload(path, file);

    if (error) setMessage(`Upload failed: ${error.message}`);
    else {
      setUrl(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
      setMessage("Photo uploaded. Save to publish it.");
    }
    setBusy(false);
    onBusy(false);
    input.value = "";
  }

  return (
    <div className="text-sm">
      <p>Photo</p>
      {url && (
        // Plain img: the preview may be a half-typed address next/image would reject.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Current photo" className="mt-2 aspect-[16/10] w-full max-w-sm object-cover" />
      )}
      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 border border-black px-4 py-3 font-semibold focus-within:ring-2 focus-within:ring-black">
        {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <Upload size={16} aria-hidden />}
        {busy ? "Uploading…" : "Upload photo"}
        <input type="file" accept={Object.keys(TYPES).join(",")} onChange={upload} disabled={busy} className="sr-only" />
      </label>
      {message && <p role="status" className="mt-2">{message}</p>}
      <label className="mt-3 block">
        Image address
        <input name={name} type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="contact-input" required />
      </label>
    </div>
  );
}
