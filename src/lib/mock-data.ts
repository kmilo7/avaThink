import type { Avatar, Message, Zone } from "@/lib/types";

function message(
  id: string,
  avatarId: string,
  zone: Zone,
  content: string,
): Message {
  return {
    id,
    avatarId,
    zone,
    content,
    createdAt: "2026-12-14T00:00:00.000Z",
  };
}

const people: Array<{
  id: string;
  name: string;
  imageUrl: string;
  position: number;
}> = [
  { id: "a1", name: "Andres Sandoval", imageUrl: "/avatars/andres_sandoval.png", position: 1 },
  { id: "a2", name: "Arturo Llanos", imageUrl: "/avatars/arturo_llanos.png", position: 2 },
  { id: "a3", name: "Betzabeth Araya", imageUrl: "/avatars/betzabeth_araya.png", position: 3 },
  { id: "a4", name: "Brayan Morales", imageUrl: "/avatars/brayan_morales.png", position: 4 },
  { id: "a5", name: "Camilo Mesa", imageUrl: "/avatars/camilo_mesa.png", position: 5 },
  { id: "a6", name: "Cesar Gómez", imageUrl: "/avatars/cesar_gomez.png", position: 6 },
  { id: "a7", name: "Cristian Gómez", imageUrl: "/avatars/cristian_gomez.png", position: 7 },
  { id: "a8", name: "Danna Potosi", imageUrl: "/avatars/danna_potosi.png", position: 8 },
  { id: "a9", name: "David Marín", imageUrl: "/avatars/david_marin.png", position: 9 },
  { id: "a10", name: "David Suárez", imageUrl: "/avatars/david_suarez.png", position: 10 },
  { id: "a11", name: "Dilan Sánchez", imageUrl: "/avatars/dilan_sanchez.png", position: 11 },
  { id: "a12", name: "Eliana Ramírez", imageUrl: "/avatars/eliana_ramirez.png", position: 12 },
  { id: "a13", name: "Emanuelle Vélez", imageUrl: "/avatars/emanuelle_velez.png", position: 13 },
  { id: "a14", name: "Etianne Vega", imageUrl: "/avatars/etianne_vega.png", position: 14 },
  { id: "a15", name: "Guillermo Villalobos", imageUrl: "/avatars/guillermo_villalobos.png", position: 15 },
  { id: "a16", name: "Ignacio Gutiérrez", imageUrl: "/avatars/ignacio_gutierrez.png", position: 16 },
  { id: "a17", name: "Ivana Tao", imageUrl: "/avatars/ivana_tao.png", position: 17 },
  { id: "a18", name: "Jeremy Fallas", imageUrl: "/avatars/jeremy_fallas.png", position: 18 },
  { id: "a19", name: "Jimena Jiménez", imageUrl: "/avatars/jimena_jimenez.png", position: 19 },
  { id: "a20", name: "Moises Ariza", imageUrl: "/avatars/moises_ariza.png", position: 20 },
  { id: "a21", name: "Jose Hernández", imageUrl: "/avatars/jose_hernandez.png", position: 21 },
  { id: "a22", name: "Juan Paipilla", imageUrl: "/avatars/juan_paipilla.png", position: 22 },
  { id: "a23", name: "Karen Cardona", imageUrl: "/avatars/karen_cardona.png", position: 23 },
  { id: "a24", name: "Karol Pico", imageUrl: "/avatars/karol_pico.png", position: 24 },
  { id: "a25", name: "Kevin Moreno", imageUrl: "/avatars/kevin_moreno.png", position: 25 },
  { id: "a26", name: "Livan Cantillo", imageUrl: "/avatars/livan_cantillo.png", position: 26 },
  { id: "a27", name: "Luis Bravo", imageUrl: "/avatars/luis_bravo.png", position: 27 },
  { id: "a28", name: "Manuel Alfaro", imageUrl: "/avatars/manuel_alfaro.png", position: 28 },
  { id: "a29", name: "Marvin Montero", imageUrl: "/avatars/marvin_montero.png", position: 29 },
  { id: "a30", name: "Miguel Torres", imageUrl: "/avatars/miguel_torres.png", position: 30 },
  { id: "a31", name: "Nilson González", imageUrl: "/avatars/nilson_gonzalez.png", position: 31 },
  { id: "a32", name: "Pablo Castañeda", imageUrl: "/avatars/pablo_castaneda.png", position: 32 },
  { id: "a33", name: "Raquel Burgos", imageUrl: "/avatars/raquel_burgos.png", position: 33 },
  { id: "a34", name: "Sonia Velandia", imageUrl: "/avatars/sonia_velandia.png", position: 34 },
];

const mockMessages: Message[] = [
  message("m1", "a1", "words", "Siempre llega con una solución antes de que el ticket se enfríe."),
  message("m2", "a1", "meme", "CTRL+Z personificado."),
  message("m3", "a5", "words", "Explica las cosas como si el servidor también pudiera entenderlas."),
  message("m4", "a5", "meme", "Documentación? Ya la escribió ayer."),
  message("m5", "a5", "words", "El que pregunta '¿y si lo automatizamos?'."),
  message("m6", "a12", "words", "Paciencia de backup: no se pierde ni se corrompe."),
  message("m7", "a12", "meme", "90% café, 10% ping exitoso."),
  message("m8", "a19", "words", "Convierte un caos de cables en un diagrama que sí se lee."),
  message("m9", "a19", "meme", "Ticket cerrado. Mood: verde."),
  message("m10", "a30", "words", "Cuando algo falla, primero piensa y después toca."),
  message("m11", "a34", "meme", "La leyenda del '¿reiniciaste?'."),
  message("m12", "a34", "words", "Hace que el grupo se sienta equipo, no fila de espera."),
];

export const MOCK_AVATARS: Avatar[] = people.map((person) => {
  const messages = mockMessages.filter((entry) => {
    if (entry.avatarId === person.id) {
      return true;
    }

    return false;
  });

  return {
    ...person,
    messages,
  };
});
