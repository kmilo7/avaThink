"use client";

import { useEffect, useState } from "react";
import type { ActivityEvent } from "@/hooks/useBoardRealtime";
import type { Avatar } from "@/lib/types";

type ActivityTickerProps = {
  events: ActivityEvent[];
  avatars: Avatar[];
};

export default function ActivityTicker({
  events,
  avatars,
}: ActivityTickerProps) {
    const [now, setNow] = useState(0);

    useEffect(() => {
    setNow(Date.now());

    const interval = setInterval(() => {
        setNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
    }, []);

    const visibleEvents = events.filter((event) => {
    const age = now - new Date(event.createdAt).getTime();
    return age < 125300;
    });
  if (visibleEvents.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Actividad reciente"
      aria-live="polite"
      className="mb-4 space-y-2 border-y border-line py-3"
    >
      {visibleEvents.map((event) => {
        const avatar = avatars.find(
          (item) => item.id === event.avatarId,
        );

        if (!avatar) return null;

        const seconds = Math.max(
          0,
          Math.floor(
            (now - new Date(event.createdAt).getTime()) / 1000,
          ),
        );

        const timeLabel =
          seconds < 60
            ? "now"
            : `${Math.floor(seconds / 60)} min ago`;

        return (
          <p
            key={event.id}
            className={`truncate text-[10px] tracking-wide text-fg transition-all duration-300 ${
            now - new Date(event.createdAt).getTime() >= 125000
                ? "translate-y-1 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            <span className="text-meme-fg">&gt;</span>{" "}
            <span className="text-strong">
              [ {event.zone.toUpperCase()} ]
            </span>{" "}
            new message for{" "}
            <span className="text-strong">{avatar.name}</span>
            {" · "}
            {timeLabel}
          </p>
        );
      })}
    </section>
  );
}
