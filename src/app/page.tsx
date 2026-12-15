"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdminBar from "@/components/AdminBar";
import AvatarGrid from "@/components/AvatarGrid";
import ExportCard from "@/components/ExportCard";
import MessageModal from "@/components/MessageModal";
import ZonePanel from "@/components/ZonePanel";
import { exportNodeToPng } from "@/lib/export";
import { getBoardSlug, getSupabaseClient } from "@/lib/supabase";
import type { Avatar, Board, Message, Zone } from "@/lib/types";

type WriteTarget = {
  avatarId: string;
  zone: Zone;
};

type BoardRow = {
  id: string;
  slug: string;
  name: string;
  editing_enabled: boolean;
};

type AvatarRow = {
  id: string;
  name: string;
  image_url: string;
  position: number;
};

type MessageRow = {
  id: string;
  avatar_id: string;
  zone: Zone;
  content: string;
  created_at: string;
};

function mapMessageRow(row: MessageRow): Message {
  return {
    id: row.id,
    avatarId: row.avatar_id,
    zone: row.zone,
    content: row.content,
    createdAt: row.created_at,
  };
}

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

function prependUniqueMessage(
  avatars: Avatar[],
  newMessage: Message,
): Avatar[] {
  return avatars.map((avatar) => {
    if (avatar.id !== newMessage.avatarId) {
      return avatar;
    }

    const exists = avatar.messages.some((entry) => entry.id === newMessage.id);

    if (exists) {
      return avatar;
    }

    return { ...avatar, messages: [newMessage, ...avatar.messages] };
  });
}

export default function Home() {
  const [board, setBoard] = useState<Board | null>(null);
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [target, setTarget] = useState<WriteTarget | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [togglingEditing, setTogglingEditing] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(
    null,
  );
  const [adminError, setAdminError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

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

  const boardId = board?.id ?? null;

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
              name: typeof updated.name === "string" ? updated.name : current.name,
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
            return current.map((avatar) => {
              const filtered = avatar.messages.filter(
                (entry) => entry.id !== deletedId,
              );

              if (filtered.length === avatar.messages.length) {
                return avatar;
              }

              return { ...avatar, messages: filtered };
            });
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [boardId]);

  const selected = avatars.find((avatar) => {
    if (avatar.id === selectedId) {
      return true;
    }

    return false;
  });

  const targetAvatar = avatars.find((avatar) => {
    if (target === null) {
      return false;
    }

    if (avatar.id === target.avatarId) {
      return true;
    }

    return false;
  });

  // Abre el modal para el avatar y la zona elegidos
  function handleWrite(avatarId: string, zone: Zone) {
    setSelectedId(avatarId);
    setSaveError(null);
    setTarget({ avatarId, zone });
  }

  // Cierra el modal sin guardar
  const handleCancel = useCallback(() => {
    setSaveError(null);
    setTarget(null);
  }, []);

  // Guarda el mensaje en Supabase
  async function handleSave(content: string) {
    if (target === null || saving) {
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("messages")
        .insert({
          avatar_id: target.avatarId,
          zone: target.zone,
          content,
        })
        .select("id, avatar_id, zone, content, created_at")
        .single<MessageRow>();

      if (error || !data) {
        const message = error ? error.message : "";
        setSaveError(formatSaveError(message, error?.code));
        setSaving(false);
        return;
      }

      const savedMessage = mapMessageRow(data);
      setAvatars((current) => {
        return prependUniqueMessage(current, savedMessage);
      });
      setSaving(false);
      setTarget(null);
    } catch {
      setSaveError("No se pudo guardar el mensaje. Intenta de nuevo.");
      setSaving(false);
    }
  }

  // Cambia boards.editing_enabled cuando hay sesión de admin
  async function handleToggleEditing() {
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

  // Borra un mensaje (permitido solo por RLS al dueño del tablero)
  async function handleDeleteMessage(messageId: string) {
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
        return current.map((avatar) => {
          return {
            ...avatar,
            messages: avatar.messages.filter((entry) => entry.id !== messageId),
          };
        });
      });
      setDeletingMessageId(null);
    } catch {
      setAdminError("No se pudo borrar el mensaje.");
      setDeletingMessageId(null);
    }
  }

  // Cierra la sesión de administrador
  async function handleSignOut() {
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

  // Exporta el muro del avatar seleccionado a PNG
  async function handleExport() {
    if (!selected || exportRef.current === null || exporting) {
      return;
    }

    setExporting(true);
    setExportError(null);

    try {
      await exportNodeToPng(exportRef.current, selected.name);
      setExporting(false);
    } catch {
      setExportError("No se pudo exportar la imagen.");
      setExporting(false);
    }
  }

  const isAdmin = sessionUserId !== null;
  const editingEnabled = board?.editingEnabled ?? false;

  return (
    <main className="min-h-full bg-bg px-4 py-6 sm:px-8">
      <header className="mb-6">
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ AVATHINK ]</p>
        <h1 className="mt-2 text-2xl text-strong">
          {board ? board.name : "avaThink"}
        </h1>
      </header>
      {isAdmin && !loading && !loadError && board ? (
        <AdminBar
          editingEnabled={editingEnabled}
          toggling={togglingEditing}
          adminEmail={sessionEmail}
          error={adminError}
          onToggleEditing={handleToggleEditing}
          onSignOut={handleSignOut}
        />
      ) : null}
      {loading ? (
        <section
          aria-label="Cargando tablero"
          className="animate-enter space-y-6"
        >
          <div className="border border-line bg-panel px-4 py-3 text-xs text-fg">
            [ CARGANDO TABLERO... ]
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="aspect-square border border-line bg-panel" />
            <div className="aspect-square border border-line bg-panel" />
            <div className="aspect-square border border-line bg-panel" />
            <div className="aspect-square border border-line bg-panel" />
          </div>
        </section>
      ) : null}
      {loadError ? (
        <div
          role="alert"
          className="animate-enter flex flex-wrap items-center justify-between gap-3 border border-danger bg-panel px-4 py-3 text-xs text-danger"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setLoadError(null);
              setReloadTick((value) => value + 1);
            }}
            className="border border-danger px-3 py-1.5 text-xs tracking-[0.15em] text-danger"
          >
            REINTENTAR
          </button>
        </div>
      ) : null}
      {!loading && !loadError && selected ? (
        <ZonePanel
          avatar={selected}
          isAdmin={isAdmin}
          deletingMessageId={deletingMessageId}
          onDeleteMessage={handleDeleteMessage}
          exporting={exporting}
          exportError={exportError}
          onExport={handleExport}
        />
      ) : null}
      {!loading && !loadError && selected ? (
        <ExportCard
          cardRef={exportRef}
          avatar={selected}
          boardName={board?.name ?? "Curso Soporte TI"}
        />
      ) : null}
      {!loading && !loadError ? (
        <AvatarGrid
          avatars={avatars}
          selectedId={selectedId}
          editingEnabled={editingEnabled}
          onSelect={setSelectedId}
          onWrite={handleWrite}
        />
      ) : null}
      {target !== null && targetAvatar ? (
        <MessageModal
          zone={target.zone}
          name={targetAvatar.name}
          saving={saving}
          error={saveError}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      ) : null}
    </main>
  );
}
