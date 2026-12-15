"use client";

import { useCallback, useEffect, useState } from "react";
import {
  type AvatarRow,
  type BoardRow,
  type MessageRow,
  mapMessageRow,
  prependUniqueMessage,
} from "@/lib/board-mappers";
import { getBoardSlug, getSupabaseClient } from "@/lib/supabase";
import type { Avatar, Board, Message, Zone } from "@/lib/types";

function formatSaveError(message: string, code?: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("límite") || lower.includes("30") || code === "P0001") {
    return "Límite de 30 mensajes alcanzado para esta zona.";
  }

  if (code === "42501" || lower.includes("row-level security")) {
    return "La edición está desactivada en este momento.";
  }

  return "No se pudo guardar el mensaje. Intenta de nuevo.";
}

/**
 * Carga el tablero, sus avatares y mensajes, y expone la escritura de mensajes.
 */
export function useBoardData() {
  const [board, setBoard] = useState<Board | null>(null);
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadBoardData() {
      try {
        const supabase = getSupabaseClient();
        const slug = getBoardSlug();

        const { data: boardRow, error: boardError } = await supabase
          .from("boards")
          .select("id, slug, name, editing_enabled")
          .eq("slug", slug)
          .single<BoardRow>();

        if (!active) {
          return;
        }

        if (boardError || !boardRow) {
          setLoadError("No se pudo cargar el tablero.");
          setLoading(false);
          return;
        }

        const { data: avatarRows, error: avatarsError } = await supabase
          .from("avatars")
          .select("id, name, image_url, position")
          .eq("board_id", boardRow.id)
          .order("position", { ascending: true })
          .returns<AvatarRow[]>();

        if (!active) {
          return;
        }

        if (avatarsError || !avatarRows) {
          setLoadError("No se pudieron cargar los avatares.");
          setLoading(false);
          return;
        }

        const messagesByAvatar = new Map<string, Message[]>();

        if (avatarRows.length > 0) {
          const avatarIds = avatarRows.map((row) => row.id);
          const { data: messageRows, error: messagesError } = await supabase
            .from("messages")
            .select("id, avatar_id, zone, content, created_at")
            .in("avatar_id", avatarIds)
            .order("created_at", { ascending: false })
            .returns<MessageRow[]>();

          if (!active) {
            return;
          }

          if (messagesError || !messageRows) {
            setLoadError("No se pudieron cargar los mensajes.");
            setLoading(false);
            return;
          }

          for (const row of messageRows) {
            const list = messagesByAvatar.get(row.avatar_id) ?? [];
            list.push(mapMessageRow(row));
            messagesByAvatar.set(row.avatar_id, list);
          }
        }

        const loadedAvatars: Avatar[] = avatarRows.map((row) => {
          return {
            id: row.id,
            name: row.name,
            imageUrl: row.image_url,
            position: row.position,
            messages: messagesByAvatar.get(row.id) ?? [],
          };
        });

        setBoard({
          id: boardRow.id,
          slug: boardRow.slug,
          name: boardRow.name,
          editingEnabled: boardRow.editing_enabled,
        });
        setAvatars(loadedAvatars);

        if (loadedAvatars.length > 0) {
          setSelectedId(loadedAvatars[0].id);
        }

        setLoadError(null);
        setLoading(false);
      } catch (err) {
        if (!active) {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Error inesperado al conectar con Supabase.";
        setLoadError(message);
        setLoading(false);
      }
    }

    void loadBoardData();

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const reload = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    setReloadTick((value) => value + 1);
  }, []);

  const clearSaveError = useCallback(() => {
    setSaveError(null);
  }, []);

  const saveMessage = useCallback(
    async (avatarId: string, zone: Zone, content: string): Promise<boolean> => {
      if (saving) {
        return false;
      }

      setSaving(true);
      setSaveError(null);

      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("messages")
          .insert({
            avatar_id: avatarId,
            zone,
            content,
          })
          .select("id, avatar_id, zone, content, created_at")
          .single<MessageRow>();

        if (error || !data) {
          const message = error ? error.message : "";
          setSaveError(formatSaveError(message, error?.code));
          setSaving(false);
          return false;
        }

        const savedMessage = mapMessageRow(data);
        setAvatars((current) => {
          return prependUniqueMessage(current, savedMessage);
        });
        setSaving(false);
        return true;
      } catch {
        setSaveError("No se pudo guardar el mensaje. Intenta de nuevo.");
        setSaving(false);
        return false;
      }
    },
    [saving],
  );

  return {
    board,
    setBoard,
    avatars,
    setAvatars,
    selectedId,
    setSelectedId,
    loading,
    loadError,
    reload,
    saving,
    saveError,
    clearSaveError,
    saveMessage,
  };
}
