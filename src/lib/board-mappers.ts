import type { Avatar, Message, Zone } from "@/lib/types";

export type BoardRow = {
  id: string;
  slug: string;
  name: string;
  editing_enabled: boolean;
};

export type AvatarRow = {
  id: string;
  name: string;
  image_url: string;
  position: number;
};

export type MessageRow = {
  id: string;
  avatar_id: string;
  zone: Zone;
  content: string;
  created_at: string;
};

export function mapMessageRow(row: MessageRow): Message {
  return {
    id: row.id,
    avatarId: row.avatar_id,
    zone: row.zone,
    content: row.content,
    createdAt: row.created_at,
  };
}

export function prependUniqueMessage(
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

export function removeMessageById(
  avatars: Avatar[],
  messageId: string,
): Avatar[] {
  return avatars.map((avatar) => {
    const filtered = avatar.messages.filter((entry) => entry.id !== messageId);

    if (filtered.length === avatar.messages.length) {
      return avatar;
    }

    return { ...avatar, messages: filtered };
  });
}

export function appendUniqueAvatar(
  avatars: Avatar[],
  newAvatar: Avatar,
): Avatar[] {
  const exists = avatars.some((entry) => entry.id === newAvatar.id);

  if (exists) {
    return avatars;
  }

  return [...avatars, newAvatar].sort((a, b) => a.position - b.position);
}

export function removeAvatarById(
  avatars: Avatar[],
  avatarId: string,
): Avatar[] {
  return avatars.filter((entry) => entry.id !== avatarId);
}
