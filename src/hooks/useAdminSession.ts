"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { type BoardRow, removeMessageById } from "@/lib/board-mappers";
import { getSupabaseClient } from "@/lib/supabase";
import type { Avatar, Board } from "@/lib/types";

type UseAdminSessionParams = {
  board: Board | null;
  setBoard: Dispatch<SetStateAction<Board | null>>;
  setAvatars: Dispatch<SetStateAction<Avatar[]>>;
};

/**
 * Gestiona la sesión de admin, el interruptor de edición y el borrado.
 */
export function useAdminSession({
  board,
  setBoard,
  setAvatars,
}: UseAdminSessionParams) {
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [togglingEditing, setTogglingEditing] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(
    null,
  );
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | null = null;

    try {
      const supabase = getSupabaseClient();

      void supabase.auth.getSession().then(({ data }) => {
        if (!active) {
          return;
        }

        const user = data.session?.user ?? null;
        setSessionUserId(user ? user.id : null);
        setSessionEmail(user?.email ?? null);
      });

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) {
          return;
        }

        const user = session?.user ?? null;
        setSessionUserId(user ? user.id : null);
        setSessionEmail(user?.email ?? null);
      });

      unsubscribe = () => {
        data.subscription.unsubscribe();
      };
    } catch {
      // El error de configuración de Supabase se muestra en loadError.
    }

    return () => {
      active = false;
      if (unsubscribe !== null) {
        unsubscribe();
      }
    };
  }, []);

  async function toggleEditing() {
    if (board === null || togglingEditing) {
      return;
    }

    setTogglingEditing(true);
    setAdminError(null);

    try {
      const supabase = getSupabaseClient();
      const nextValue = !board.editingEnabled;
      const { data, error } = await supabase
        .from("boards")
        .update({ editing_enabled: nextValue })
        .eq("id", board.id)
        .select("id, slug, name, editing_enabled")
        .single<BoardRow>();

      if (error || !data) {
        setAdminError("No tienes permiso para cambiar el estado de edición.");
        setTogglingEditing(false);
        return;
      }

      setBoard({
        id: data.id,
        slug: data.slug,
        name: data.name,
        editingEnabled: data.editing_enabled,
      });
      setTogglingEditing(false);
    } catch {
      setAdminError("No se pudo actualizar el estado de edición.");
      setTogglingEditing(false);
    }
  }

  async function deleteMessage(messageId: string) {
    if (deletingMessageId !== null) {
      return;
    }

    setDeletingMessageId(messageId);
    setAdminError(null);

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("messages")
        .delete()
        .eq("id", messageId);

      if (error) {
        setAdminError("No se pudo borrar el mensaje.");
        setDeletingMessageId(null);
        return;
      }

      setAvatars((current) => {
        return removeMessageById(current, messageId);
      });
      setDeletingMessageId(null);
    } catch {
      setAdminError("No se pudo borrar el mensaje.");
      setDeletingMessageId(null);
    }
  }

  async function signOut() {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      setSessionUserId(null);
      setSessionEmail(null);
      setAdminError(null);
    } catch {
      setAdminError("No se pudo cerrar la sesión.");
    }
  }

  return {
    isAdmin: sessionUserId !== null,
    sessionEmail,
    togglingEditing,
    deletingMessageId,
    adminError,
    toggleEditing,
    deleteMessage,
    signOut,
  };
}
