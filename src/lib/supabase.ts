import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_BOARD_SLUG = "curso-soporte-ti";

let browserClient: SupabaseClient | null = null;

/**
 * Devuelve el slug del tablero configurado en el entorno.
 */
export function getBoardSlug(): string {
  const slug = process.env.NEXT_PUBLIC_BOARD_SLUG;

  if (slug && slug.trim().length > 0) {
    return slug.trim();
  }

  return DEFAULT_BOARD_SLUG;
}

/**
 * Crea o reutiliza el cliente público de Supabase (solo llave anon).
 */
export function getSupabaseClient(): SupabaseClient {
  if (browserClient !== null) {
    return browserClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.",
    );
  }

  browserClient = createClient(url, anonKey);
  return browserClient;
}
