"use client";

import { useState } from "react";
import AvatarGrid from "@/components/AvatarGrid";
import ZonePanel from "@/components/ZonePanel";
import { MOCK_AVATARS } from "@/lib/mock-data";

export default function Home() {
  const [selectedId, setSelectedId] = useState(MOCK_AVATARS[0].id);

  const selected = MOCK_AVATARS.find((avatar) => {
    if (avatar.id === selectedId) {
      return true;
    }

    return false;
  });

  return (
    <main className="min-h-full bg-bg px-4 py-6 sm:px-8">
      <header className="mb-6">
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ AVATHINK ]</p>
        <h1 className="mt-2 text-2xl text-strong">avaThink</h1>
      </header>
      {selected ? <ZonePanel avatar={selected} /> : null}
      <AvatarGrid
        avatars={MOCK_AVATARS}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </main>
  );
}
