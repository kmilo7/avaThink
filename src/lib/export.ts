import { toPng } from "html-to-image";

/**
 * Construye el nombre de archivo `nombre-muro.png` sin tildes ni espacios.
 */
export function buildExportFilename(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.length === 0) {
    return "avatar-muro.png";
  }

  return `${normalized}-muro.png`;
}

async function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll("img"));

  await Promise.all(
    images.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return Promise.resolve();
      }

      return new Promise<void>((resolve) => {
        const done = () => {
          resolve();
        };
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
    }),
  );
}

/**
 * Exporta un nodo HTML a PNG con pixelRatio 2 esperando fuentes e imágenes.
 */
export async function exportNodeToPng(
  node: HTMLElement,
  avatarName: string,
): Promise<void> {
  if (document.fonts) {
    await document.fonts.ready;
  }

  await waitForImages(node);

  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#070B14",
  });

  const link = document.createElement("a");
  link.download = buildExportFilename(avatarName);
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
