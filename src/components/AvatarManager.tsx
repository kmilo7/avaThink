"use client";

import { useEffect, useRef, useState } from "react";
import type { Avatar } from "@/lib/types";

const MAX_FILE_BYTES = 1024 * 1024;
const REQUIRED_SIZE_PX = 512;
const MAX_NAME_LENGTH = 60;

type AvatarManagerProps = {
  avatars: Avatar[];
  onAddAvatar: (name: string, file: File) => Promise<string | null>;
  onDeleteAvatar: (avatar: Avatar) => Promise<string | null>;
  onClose: () => void;
};

async function readPngDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    const width = bitmap.width;
    const height = bitmap.height;
    bitmap.close();
    return { width, height };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No se pudo leer la imagen."));
    };

    img.src = objectUrl;
  });
}

export default function AvatarManager({
  avatars,
  onAddAvatar,
  onDeleteAvatar,
  onClose,
}: AvatarManagerProps) {
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl !== null) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function clearSelectedFile() {
    if (previewUrl !== null) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current !== null) {
      fileInputRef.current.value = "";
    }
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFormError(null);
    const picked = event.target.files?.[0] ?? null;

    if (picked === null) {
      clearSelectedFile();
      return;
    }

    if (picked.type !== "image/png") {
      clearSelectedFile();
      setFormError("Solo se permiten imágenes en formato PNG.");
      return;
    }

    if (picked.size > MAX_FILE_BYTES) {
      clearSelectedFile();
      setFormError("La imagen no debe superar 1 MB.");
      return;
    }

    try {
      const { width, height } = await readPngDimensions(picked);

      if (width !== REQUIRED_SIZE_PX || height !== REQUIRED_SIZE_PX) {
        clearSelectedFile();
        setFormError(
          `La imagen debe medir exactamente 512x512 px (actual: ${width}x${height}).`,
        );
        return;
      }
    } catch {
      clearSelectedFile();
      setFormError("No se pudieron leer las dimensiones del archivo PNG.");
      return;
    }

    if (previewUrl !== null) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const trimmedName = name.trim();

    if (trimmedName.length === 0 || trimmedName.length > MAX_NAME_LENGTH) {
      setFormError("El nombre debe tener entre 1 y 60 caracteres.");
      return;
    }

    if (file === null) {
      setFormError("Selecciona una imagen PNG de 512x512 px.");
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const error = await onAddAvatar(trimmedName, file);

    if (error !== null) {
      setFormError(error);
      setSubmitting(false);
      return;
    }

    setName("");
    clearSelectedFile();
    setSubmitting(false);
  }

  async function handleConfirmDelete(avatar: Avatar) {
    if (deletingId !== null) {
      return;
    }

    setDeletingId(avatar.id);
    setDeleteError(null);

    const error = await onDeleteAvatar(avatar);

    if (error !== null) {
      setDeleteError(error);
      setDeletingId(null);
      return;
    }

    setConfirmDeleteId(null);
    setDeletingId(null);
  }

  return (
    <section
      aria-label="Gestión de avatares"
      className="animate-enter mb-6 border border-line bg-panel p-4"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <p className="text-xs tracking-[0.2em] text-meme-fg">
          [ GESTIÓN DE AVATARES ]
        </p>
        <button
          type="button"
          onClick={onClose}
          className="border border-line px-2.5 py-1 text-xs tracking-[0.15em] text-fg hover:border-fg"
        >
          CERRAR
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4 border-b border-line pb-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="new-avatar-name"
              className="block text-xs tracking-[0.15em] text-fg"
            >
              NOMBRE DEL INTEGRANTE
            </label>
            <input
              id="new-avatar-name"
              type="text"
              maxLength={MAX_NAME_LENGTH}
              disabled={submitting}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
              }}
              placeholder="Ej: Laura Méndez"
              className="mt-2 w-full border border-line bg-bg px-3 py-2 text-sm text-strong outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="new-avatar-file"
              className="block text-xs tracking-[0.15em] text-fg"
            >
              FOTO (PNG · 512x512 · MÁX 1 MB)
            </label>
            <input
              ref={fileInputRef}
              id="new-avatar-file"
              type="file"
              accept="image/png"
              disabled={submitting}
              onChange={handleFileChange}
              className="mt-2 block w-full border border-line bg-bg px-3 py-1.5 text-xs text-fg file:mr-3 file:border file:border-line file:bg-panel file:px-2 file:py-1 file:text-xs file:text-strong"
            />
          </div>
        </div>

        {previewUrl !== null ? (
          <div className="flex items-center gap-3">
            <div className="h-16 w-16 overflow-hidden rounded-[4px] border border-line bg-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Vista previa"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-xs text-fg">Vista previa 512x512 PNG</span>
          </div>
        ) : null}

        {formError !== null ? (
          <p
            role="alert"
            className="border border-danger bg-bg px-3 py-2 text-xs text-danger"
          >
            {formError}
          </p>
        ) : null}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="border border-meme bg-meme px-4 py-2 text-xs tracking-[0.15em] text-strong disabled:opacity-50"
          >
            {submitting ? "SUBIENDO..." : "AGREGAR AVATAR"}
          </button>
        </div>
      </form>

      <div className="mt-4">
        <p className="mb-3 text-xs tracking-[0.15em] text-fg">
          AVATARES ACTUALES ({avatars.length})
        </p>

        {deleteError !== null ? (
          <p
            role="alert"
            className="mb-3 border border-danger bg-bg px-3 py-2 text-xs text-danger"
          >
            {deleteError}
          </p>
        ) : null}

        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {avatars.map((avatar) => {
            const isConfirming = confirmDeleteId === avatar.id;
            const isDeleting = deletingId === avatar.id;

            return (
              <li
                key={avatar.id}
                className="border border-line bg-bg p-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-[4px] border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={avatar.imageUrl}
                        alt={avatar.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="truncate text-strong">{avatar.name}</span>
                  </div>

                  {!isConfirming ? (
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => {
                        setDeleteError(null);
                        setConfirmDeleteId(avatar.id);
                      }}
                      className="shrink-0 border border-danger px-2 py-1 text-[11px] tracking-[0.1em] text-danger disabled:opacity-40"
                    >
                      ELIMINAR
                    </button>
                  ) : null}
                </div>

                {isConfirming ? (
                  <div className="mt-2 border-t border-line pt-2">
                    <p className="text-[11px] text-danger">
                      ¿Eliminar a {avatar.name}? También se borrarán todos sus
                      mensajes.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          void handleConfirmDelete(avatar);
                        }}
                        className="border border-danger bg-danger px-2 py-1 text-[11px] tracking-[0.1em] text-bg disabled:opacity-50"
                      >
                        {isDeleting ? "BORRANDO..." : "CONFIRMAR"}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          setConfirmDeleteId(null);
                        }}
                        className="border border-line px-2 py-1 text-[11px] tracking-[0.1em] text-fg disabled:opacity-50"
                      >
                        CANCELAR
                      </button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
