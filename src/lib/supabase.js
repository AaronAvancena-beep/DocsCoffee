import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

let normalizedUrl = "";
try {
  if (rawUrl) {
    const parsed = new URL(rawUrl);
    if (parsed.hostname === "supabase.com") {
      console.error(
        "[Doc’s Coffee] You pasted the Supabase Dashboard URL. Use your Project URL (https://<project-ref>.supabase.co) from Project Settings -> API."
      );
    } else {
      normalizedUrl = parsed.origin; // Strips any accidental /rest/v1 or /auth/v1 suffix
    }
  }
} catch {
  console.error("[Doc’s Coffee] Invalid VITE_SUPABASE_URL format in .env");
}

export const isSupabaseConfigured = Boolean(
  normalizedUrl &&
    supabaseAnonKey &&
    !normalizedUrl.includes("your-project-ref") &&
    supabaseAnonKey !== "your-supabase-anon-key"
);

export const supabase = isSupabaseConfigured
  ? createClient(normalizedUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;