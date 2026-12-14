export type Zone = "words" | "meme";

export type Message = {
  id: string;
  avatarId: string;
  zone: Zone;
  content: string;
  createdAt: string;
};

export type Avatar = {
  id: string;
  name: string;
  imageUrl: string;
  position: number;
  messages: Message[];
};
