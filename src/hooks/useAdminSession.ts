"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  type AvatarRow,
  type BoardRow,
  appendUniqueAvatar,
  removeAvatarById,
  removeMessageById,
} from "@/lib/board-mappers";
import { getSupabaseClient } from "@/lib/supabase";
import type { Avatar, Board } from "@/lib/types";

type UseAdminSessionParams = {
  board: Board | null;
  avatars: Avatar[];
  setBoard: Dispatch<SetStateAction<Board | null>>;
  setAvatars: Dispatch<SetStateAction<Avatar[]>>;
};

const STORAGE_PUBLIC_PREFIX = "/storage/v1/object/public/avatars/";

function extractStoragePath(imageUrl: string): string | null {
  const index = imageUrl.indexOf(STORAGE_PUBLIC_PREFIX);

  if (index === -1) {
    return null;
  }

  const rawPath = imageUrl.slice(index + STORAGE_PUBLIC_PREFIX.length);
  const cleanPath = rawPath.split("?")[0];

  if (cleanPath.length === 0) {
    return null;
  }

  return decodeURIComponent(cleanPath);
}

/**
 * Gestiona la sesión de admin, edición, borrado de mensajes y gestión de avatares.
 */
export function useAdminSession({
  board,
  avatars,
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

  async function addAvatar(name: string, file: File): Promise<string | null> {
    if (board === null) {
      return "El tablero no está cargado.";
    }

    const supabase = getSupabaseClient();
    const fileName = `${crypto.randomUUID()}.png`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(fileName, file, {
        contentType: "image/png",
        upsert: false,
      });

    if (uploadError) {
      return "No se pudo subir la imagen a Storage.";
    }

    const { data: urlData } = supabase.storage
      .from("avatars")
      .getPublicUrl(fileName);

    let maxPosition = 0;
    for (const item of avatars) {
      if (item.position > maxPosition) {
        maxPosition = item.position;
      }
    }

    const { data: insertedRow, error: insertError } = await supabase
      .from("avatars")
      .insert({
        board_id: board.id,
        name,
        image_url: urlData.publicUrl,
        position: maxPosition + 1,
      })
      .select("id, name, image_url, position")
      .single<AvatarRow>();

    if (insertError || !insertedRow) {
      await supabase.storage.from("avatars").remove([fileName]);
      return "No se pudo guardar el avatar en la base de datos.";
    }

    const created: Avatar = {
      id: insertedRow.id,
      name: insertedRow.name,
      imageUrl: insertedRow.image_url,
      position: insertedRow.position,
      messages: [],
    };

    setAvatars((current) => appendUniqueAvatar(current, created));
    return null;
  }

  async function deleteAvatar(avatar: Avatar): Promise<string | null> {
    const supabase = getSupabaseClient();
    const { error: deleteError } = await supabase
      .from("avatars")
      .delete()
      .eq("id", avatar.id);

    if (deleteError) {
      return "No se pudo eliminar el avatar.";
    }

    const storagePath = extractStoragePath(avatar.imageUrl);

    if (storagePath !== null) {
      await supabase.storage.from("avatars").remove([storagePath]);
    }

    setAvatars((current) => removeAvatarById(current, avatar.id));
    return null;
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
    addAvatar,
    deleteAvatar,
    signOut,
  };
}
