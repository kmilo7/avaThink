"use client";

import { useCallback, useState } from "react";
import AvatarGrid from "@/components/AvatarGrid";
import MessageModal from "@/components/MessageModal";
import ZonePanel from "@/components/ZonePanel";
import { MOCK_AVATARS } from "@/lib/mock-data";
import type { Avatar, Message, Zone } from "@/lib/types";

type WriteTarget = {
  avatarId: string;
  zone: Zone;
};

export default function Home() {
  const [avatars, setAvatars] = useState<Avatar[]>(MOCK_AVATARS);
  const [selectedId, setSelectedId] = useState(MOCK_AVATARS[0].id);
  const [target, setTarget] = useState<WriteTarget | null>(null);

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
    setTarget({ avatarId, zone });
  }

  // Cierra el modal sin guardar
  const handleCancel = useCallback(() => {
    setTarget(null);
  }, []);

  // Guarda el mensaje en la lista local del avatar (se pierde al recargar)
  function handleSave(content: string) {
    if (target === null) {
      return;
    }

    const newMessage: Message = {
      id: `local-${Date.now()}`,
      avatarId: target.avatarId,
      zone: target.zone,
      content,
      createdAt: new Date().toISOString(),
    };

    setAvatars((current) => {
      return current.map((avatar) => {
        if (avatar.id === target.avatarId) {
          return { ...avatar, messages: [newMessage, ...avatar.messages] };
        }

        return avatar;
      });
    });

    setTarget(null);
  }

  return (
    <main className="min-h-full bg-bg px-4 py-6 sm:px-8">
      <header className="mb-6">
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ AVATHINK ]</p>
        <h1 className="mt-2 text-2xl text-strong">avaThink</h1>
      </header>
      {selected ? <ZonePanel avatar={selected} /> : null}
      <AvatarGrid
        avatars={avatars}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onWrite={handleWrite}
      />
      {target !== null && targetAvatar ? (
        <MessageModal
          zone={target.zone}
          name={targetAvatar.name}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      ) : null}
    </main>
  );
}
