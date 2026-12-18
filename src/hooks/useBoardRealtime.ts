"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  type AvatarRow,
  type BoardRow,
  type MessageRow,
  appendUniqueAvatar,
  mapMessageRow,
  prependUniqueMessage,
  removeAvatarById,
  removeMessageById,
} from "@/lib/board-mappers";
import { getSupabaseClient } from "@/lib/supabase";
import type { Avatar, Board } from "@/lib/types";

type UseBoardRealtimeParams = {
  boardId: string | null;
  setBoard: Dispatch<SetStateAction<Board | null>>;
  setAvatars: Dispatch<SetStateAction<Avatar[]>>;
};

export type ActivityEvent = {
  id: string;
  avatarId: string;
  zone: "words" | "meme";
  createdAt: string;
};

/**
 * Suscribe el tablero a cambios en tiempo real de `boards` y `messages`.
 */
export function useBoardRealtime({
  boardId,
  setBoard,
  setAvatars,
}: UseBoardRealtimeParams) {
  const [activeAvatarId, setActiveAvatarId] = useState<string | null>(null);
  const [recentEvents, setRecentEvents] = useState<ActivityEvent[]>([]);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (boardId === null) {
      return;
    }

    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`board-realtime-${boardId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "boards",
          filter: `id=eq.${boardId}`,
        },
        (payload) => {
          const updated = payload.new as Partial<BoardRow>;

          setBoard((current) => {
            if (current === null) {
              return current;
            }

            return {
              ...current,
              name:
                typeof updated.name === "string" ? updated.name : current.name,
              editingEnabled:
                typeof updated.editing_enabled === "boolean"
                  ? updated.editing_enabled
                  : current.editingEnabled,
            };
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const inserted = payload.new as MessageRow;
          const newMessage = mapMessageRow(inserted);

          setActiveAvatarId(inserted.avatar_id);

          setRecentEvents((current) => [
            {
              id: inserted.id,
              avatarId: inserted.avatar_id,
              zone: inserted.zone,
              createdAt: inserted.created_at,
            },
            ...current,
          ].slice(0, 5));

          if (pulseTimer.current !== null) {
            clearTimeout(pulseTimer.current);
          }

          pulseTimer.current = setTimeout(() => {
            setActiveAvatarId(null);
            pulseTimer.current = null;
          }, 1200);

          setAvatars((current) => {
            return prependUniqueMessage(current, newMessage);
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const deletedId = (payload.old as { id?: string } | null)?.id;

          if (!deletedId) {
            return;
          }

          setAvatars((current) => {
            return removeMessageById(current, deletedId);
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "avatars",
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => {
          const inserted = payload.new as AvatarRow;
          const newAvatar: Avatar = {
            id: inserted.id,
            name: inserted.name,
            imageUrl: inserted.image_url,
            position: inserted.position,
            messages: [],
          };

          setAvatars((current) => {
            return appendUniqueAvatar(current, newAvatar);
          });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "avatars",
        },
        (payload) => {
          const deletedId = (payload.old as { id?: string } | null)?.id;

          if (!deletedId) {
            return;
          }

          setAvatars((current) => {
            return removeAvatarById(current, deletedId);
          });
        },
      )
      .subscribe();

    return () => {
      if (pulseTimer.current !== null) {
        clearTimeout(pulseTimer.current);
        pulseTimer.current = null;
      }

      void supabase.removeChannel(channel);
    };
  
  }, [boardId, setAvatars, setBoard]);
  return {
  activeAvatarId,
  recentEvents,
  };
  
}
