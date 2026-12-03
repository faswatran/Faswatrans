import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

// Serve only photos referenced by publicly readable news or investor records.
export const Route = createFileRoute("/api/public/news-photo/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!path || path.length > 512 || path.includes("..") || path.startsWith("/")) {
          return new Response("Not found", { status: 404 });
        }
        const url = import.meta.env['VITE_SUPABASE_URL'];
        const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
        if (!url || !key) return new Response("Not configured", { status: 503 });
        const client = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            headers.set("apikey", key);
            return fetch(input, { ...init, headers });
          } },
        });

        const photoUrl = `/api/public/news-photo/${path}`;
        const [{ data: newsPhoto }, { data: investorPhoto }] = await Promise.all([
          client.from("news_posts").select("id").eq("photo_url", photoUrl).maybeSingle(),
          client.from("investors").select("id").eq("photo_url", photoUrl).eq("is_published", true).maybeSingle(),
        ]);
        if (!newsPhoto && !investorPhoto) return new Response("Not found", { status: 404 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("news-photos").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        const buf = await data.arrayBuffer();
        return new Response(buf, {
          headers: {
            "Content-Type": data.type || "image/jpeg",
            "Cache-Control": "private, no-store",
          },
        });
      },
    },
  },
});
