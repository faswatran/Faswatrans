import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Handshake, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Tables } from "@/integrations/supabase/types";
import { hasPublicBackendConfig } from "@/lib/utils";

const publicBackendIsConfigured = () => hasPublicBackendConfig(
  import.meta.env["VITE_SUPABASE_URL"],
  import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
);

export type Investor = Tables<"investors">;
// Investor photos share the news photo storage and public photo address, under their own folder.
const PHOTO_PREFIX = "/api/public/news-photo/";

export function InvestorManager() {
  const [items, setItems] = useState<Investor[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [publishNew, setPublishNew] = useState(false);

  const load = useCallback(async () => {
    if (!publicBackendIsConfigured()) {
      setItems([]);
      return;
    }
    try {
      const { data, error } = await supabase.from("investors").select("*").order("created_at", { ascending: true });
      if (error) {
        toast.error(error.message);
        setItems([]);
        return;
      }
      setItems(data ?? []);
    } catch {
      setItems([]);
      toast.error("Investor information could not be loaded right now.");
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const photo = f.get("photo");
    if (!name) return;
    if (!publicBackendIsConfigured()) {
      toast.error("Investor editing is temporarily unavailable.");
      return;
    }
    setBusy(true);
    try {
      let photo_url: string | null = null;
      if (photo instanceof File && photo.size > 0) {
        const path = `investors/${crypto.randomUUID()}-${photo.name.replace(/[^\w.-]/g, "_")}`;
        const { error: upErr } = await supabase.storage.from("news-photos").upload(path, photo);
        if (upErr) throw upErr;
        photo_url = `${PHOTO_PREFIX}${path}`;
      }
      const { error } = await supabase.from("investors").insert({ name, message: message || null, photo_url, is_published: publishNew });
      if (error) throw error;
      toast.success(publishNew ? "Investor published on the Investor page." : "Investor saved as a private draft.");
      form.reset();
      setPublishNew(false);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add investor");
    } finally {
      setBusy(false);
    }
  }

  async function remove(inv: Investor) {
    if (!publicBackendIsConfigured()) {
      toast.error("Investor editing is temporarily unavailable.");
      return;
    }
    try {
      const { error } = await supabase.from("investors").delete().eq("id", inv.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      if (inv.photo_url?.startsWith(PHOTO_PREFIX)) {
        await supabase.storage.from("news-photos").remove([inv.photo_url.replace(PHOTO_PREFIX, "")]);
      }
      toast.success("Investor removed.");
      await load();
    } catch {
      toast.error("Investor could not be removed right now.");
    }
  }

  async function togglePublished(inv: Investor) {
    if (!publicBackendIsConfigured()) {
      toast.error("Investor editing is temporarily unavailable.");
      return;
    }
    const is_published = !inv.is_published;
    try {
      const { error } = await supabase.from("investors").update({ is_published }).eq("id", inv.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success(is_published ? "Investor published." : "Investor hidden from the public page.");
      await load();
    } catch {
      toast.error("Investor could not be updated right now.");
    }
  }

  return (
    <section className="mt-8">
      <h2 className="font-display text-2xl">Investors</h2>
      <p className="mt-1 text-sm text-muted-foreground">Add an investor's photo, name and a good word. Choose which entries appear on the public page.</p>
      <form onSubmit={onSubmit} className="mt-6 grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="inv-name">Name</Label>
          <Input id="inv-name" name="name" required maxLength={120} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="inv-photo">Picture</Label>
          <Input id="inv-photo" name="photo" type="file" accept="image/*" className="mt-1" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="inv-message">A good word about them</Label>
          <textarea
            id="inv-message"
            name="message"
            rows={3}
            maxLength={600}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Checkbox id="inv-publish" checked={publishNew} onCheckedChange={(checked) => setPublishNew(checked === true)} />
          <Label htmlFor="inv-publish" className="cursor-pointer">Show on the public Investor page</Label>
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Add investor"}</Button>
        </div>
      </form>

      <div className="mt-6 grid gap-4">
        {items?.map((inv) => (
          <div key={inv.id} className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
            {inv.photo_url
              ? <img src={inv.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" />
              : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary"><Handshake className="h-6 w-6 text-accent" /></div>}
            <div className="min-w-48 flex-1">
              <p className="font-display">{inv.name}</p>
              {inv.message && <p className="line-clamp-2 text-sm text-muted-foreground">{inv.message}</p>}
              <p className="mt-1 text-xs text-muted-foreground">{inv.is_published ? "Visible on public page" : "Private draft"}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => togglePublished(inv)}>
              {inv.is_published ? "Hide" : "Publish"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => remove(inv)}><Trash2 className="h-4 w-4" /> Delete</Button>
          </div>
        ))}
        {items?.length === 0 && <p className="text-sm text-muted-foreground">No investors added yet.</p>}
      </div>
    </section>
  );
}
