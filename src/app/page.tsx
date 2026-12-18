"use client";

import { useCallback, useRef, useState } from "react";
import AdminBar from "@/components/AdminBar";
import AvatarGrid from "@/components/AvatarGrid";
import AvatarManager from "@/components/AvatarManager";
import EntryGate from "@/components/EntryGate";
import ExportCard from "@/components/ExportCard";
import MessageModal from "@/components/MessageModal";
import StatsStrip from "@/components/StatsStrip";
import ViewModal from "@/components/ViewModal";
import { useAdminSession } from "@/hooks/useAdminSession";
import { useBoardData } from "@/hooks/useBoardData";
import { useBoardRealtime } from "@/hooks/useBoardRealtime";
import { exportNodeToPng } from "@/lib/export";
import type { Zone } from "@/lib/types";
import ActivityTicker from "@/components/ActivityTicker";

type WriteTarget = {
  avatarId: string;
  zone: Zone;
};

export default function Home() {
  const {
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
  } = useBoardData();

  const { activeAvatarId, recentEvents } = useBoardRealtime({
  boardId: board?.id ?? null,
  setBoard,
  setAvatars,
  });

  const {
    isAdmin,
    sessionEmail,
    togglingEditing,
    deletingMessageId,
    adminError,
    toggleEditing,
    deleteMessage,
    addAvatar,
    deleteAvatar,
    signOut,
  } = useAdminSession({
    board,
    avatars,
    setBoard,
    setAvatars,
  });

  const [avatarsOpen, setAvatarsOpen] = useState(false);
  const [target, setTarget] = useState<WriteTarget | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const selected =
    avatars.find((avatar) => avatar.id === selectedId) ?? avatars[0];
  const targetAvatar = avatars.find(
    (avatar) => target !== null && avatar.id === target.avatarId,
  );

  // Abre el modal para el avatar y la zona elegidos
  function handleWrite(avatarId: string, zone: Zone) {
    setSelectedId(avatarId);
    clearSaveError();
    setTarget({ avatarId, zone });
  }

  // Abre el modal VIEW para el avatar elegido
  function handleView(avatarId: string) {
    setSelectedId(avatarId);
    setExportError(null);
    setViewOpen(true);
  }

  // Cierra el modal VIEW
  const handleCloseView = useCallback(() => {
    setViewOpen(false);
  }, []);

  // Cierra el modal sin guardar
  const handleCancel = useCallback(() => {
    clearSaveError();
    setTarget(null);
  }, [clearSaveError]);

  // Guarda el mensaje en Supabase
  async function handleSave(content: string) {
    if (target === null) {
      return;
    }

    const saved = await saveMessage(target.avatarId, target.zone, content);

    if (saved) {
      setTarget(null);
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

  const editingEnabled = board?.editingEnabled ?? false;
  const messageCount = avatars.reduce(
    (total, avatar) => total + avatar.messages.length,
    0,
  );

  return (
    <EntryGate isAdmin={isAdmin} avatarCount={avatars.length}>
      <main className="min-h-full bg-bg px-4 py-6 sm:px-8">
      <header className="mb-6">
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ AVATHINK ]</p>
        <h1 className="mt-2 text-2xl text-strong">
          {board ? board.name : "avaThink"}
        </h1>
      </header>
      <ActivityTicker events={recentEvents} avatars={avatars} />
      {isAdmin && !loading && !loadError && board ? (
        <AdminBar
          editingEnabled={editingEnabled}
          toggling={togglingEditing}
          avatarsOpen={avatarsOpen}
          adminEmail={sessionEmail}
          error={adminError}
          onToggleEditing={toggleEditing}
          onToggleAvatars={() => {
            setAvatarsOpen((open) => !open);
          }}
          onSignOut={signOut}
        />
      ) : null}
      {isAdmin && avatarsOpen && !loading && !loadError && board ? (
        <AvatarManager
          avatars={avatars}
          onAddAvatar={addAvatar}
          onDeleteAvatar={deleteAvatar}
          onClose={() => {
            setAvatarsOpen(false);
          }}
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
            onClick={reload}
            className="border border-danger px-3 py-1.5 text-xs tracking-[0.15em] text-danger"
          >
            REINTENTAR
          </button>
        </div>
      ) : null}
      {!loading && !loadError ? (
        <StatsStrip
          avatarCount={avatars.length}
          messageCount={messageCount}
          editingEnabled={editingEnabled}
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
          activeAvatarId={activeAvatarId}
          editingEnabled={editingEnabled}
          onView={handleView}
          onWrite={handleWrite}
        />
      ) : null}
      {viewOpen && selected ? (
        <ViewModal
          avatar={selected}
          isAdmin={isAdmin}
          deletingMessageId={deletingMessageId}
          onDeleteMessage={deleteMessage}
          exporting={exporting}
          exportError={exportError}
          onExport={handleExport}
          onClose={handleCloseView}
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
    </EntryGate>
  );
}
