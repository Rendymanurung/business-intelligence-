import { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Pencil, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import { DEFAULT_BUSINESS_IDEAS } from "../../data/businessIdeas";

const STORAGE_KEY = "vgsales-business-ideas-v1";
const MAX_IMAGE_DIM = 960;

function loadStoredOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredOverrides(overrides) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    return true;
  } catch {
    return false;
  }
}

// Downscale uploaded photos so all 4 images fit safely within browser localStorage limits.
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("INVALID_TYPE"));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/webp", 0.85);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("LOAD_FAILED"));
    };

    img.src = objectUrl;
  });
}

function IdeaCard({ card, isEn, override, onUpdateCard, onResetCard }) {
  const fileInputRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const activeTitle =
    override?.title !== undefined
      ? override.title
      : isEn
      ? card.titleEn
      : card.titleId;
  const activeDescription =
    override?.description !== undefined
      ? override.description
      : isEn
      ? card.descriptionEn
      : card.descriptionId;
  const activeImage =
    override?.image !== undefined ? override.image : card.image || "";

  const [draftTitle, setDraftTitle] = useState(activeTitle);
  const [draftDescription, setDraftDescription] = useState(activeDescription);

  useEffect(() => {
    if (!editing) {
      setDraftTitle(activeTitle);
      setDraftDescription(activeDescription);
    }
  }, [activeTitle, activeDescription, editing]);

  const handleFileSelected = async (file) => {
    if (!file) return;
    setUploadError("");
    try {
      const dataUrl = await compressImageFile(file);
      const saved = onUpdateCard(card.id, { image: dataUrl });
      if (!saved) {
        setUploadError(
          isEn
            ? "Browser storage is full. Use a smaller image or clear one slot."
            : "Penyimpanan browser penuh. Pilih gambar lebih kecil atau hapus satu foto."
        );
      }
    } catch {
      setUploadError(
        isEn
          ? "Please select a valid PNG, JPG, or WebP image."
          : "Pilih berkas gambar yang valid (PNG, JPG, atau WebP)."
      );
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  const handleSaveText = (e) => {
    e.preventDefault();
    const cleanedTitle = draftTitle.trim() || (isEn ? card.titleEn : card.titleId);
    const cleanedDesc =
      draftDescription.trim() || (isEn ? card.descriptionEn : card.descriptionId);
    onUpdateCard(card.id, {
      title: cleanedTitle,
      description: cleanedDesc,
    });
    setEditing(false);
  };

  const hasOverride =
    override &&
    (override.title !== undefined ||
      override.description !== undefined ||
      override.image !== undefined);

  return (
    <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden flex flex-col h-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-inset)] border-b border-[var(--border-subtle)] group shrink-0"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelected(file);
            e.target.value = "";
          }}
        />

        {activeImage ? (
          <>
            <img
              src={activeImage}
              alt={activeTitle}
              className="absolute inset-0 w-full h-full object-cover object-center block"
            />
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={isEn ? `Change photo for ${activeTitle}` : `Ganti foto ${activeTitle}`}
                className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[var(--bg-inset)]/95 border border-[var(--border-control)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--accent-gold-text)] shrink-0" aria-hidden="true" />
                <span>{isEn ? "Change" : "Ganti Foto"}</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateCard(card.id, { image: "" })}
                aria-label={isEn ? `Remove photo for ${activeTitle}` : `Hapus foto ${activeTitle}`}
                className="min-h-[36px] min-w-[36px] p-1.5 rounded-lg bg-[var(--bg-inset)]/95 border border-[var(--border-control)] hover:border-[var(--accent-red-text)] text-[var(--accent-red-text)] inline-flex items-center justify-center"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`absolute inset-0 w-full h-full p-4 flex flex-col items-center justify-center text-center transition-colors ${
              dragOver ? "bg-[var(--bg-elevated)]" : "hover:bg-[var(--bg-elevated)]/45"
            }`}
          >
            <div
              className={`w-full h-full rounded-xl border border-dashed flex flex-col items-center justify-center gap-2 px-4 transition-colors ${
                dragOver
                  ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)]/60"
                  : "border-[var(--border-control)]"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center">
                <ImagePlus className="w-5 h-5 text-[var(--accent-gold-text)]" aria-hidden="true" />
              </div>
              <span className="font-fell text-sm font-semibold text-[var(--text-primary)]">
                {isEn ? "Add Photo" : "Tambah Foto"}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {isEn ? "Click or drop an image here" : "Klik atau seret gambar ke sini"}
              </span>
            </div>
          </button>
        )}
      </div>

      {uploadError && (
        <p role="alert" className="px-4 pt-2.5 text-xs text-[var(--accent-red-text)]">
          {uploadError}
        </p>
      )}

      <div className="p-4 flex-1 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] font-fira text-[11px] font-semibold text-[var(--accent-gold-text)]">
            {isEn ? card.slotLabelEn : card.slotLabelId}
          </span>

          <div className="flex items-center gap-1">
            {hasOverride && !editing && (
              <button
                type="button"
                onClick={() => onResetCard(card.id)}
                title={isEn ? "Reset card to default" : "Kembalikan ke default"}
                aria-label={isEn ? `Reset ${activeTitle}` : `Reset ${activeTitle}`}
                className="min-h-[34px] min-w-[34px] p-1.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditing((prev) => !prev)}
              aria-expanded={editing}
              aria-label={isEn ? `Edit ${activeTitle}` : `Edit ${activeTitle}`}
              className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
            >
              <Pencil className="w-3 h-3 text-[var(--accent-gold-text)] shrink-0" aria-hidden="true" />
              <span>{editing ? (isEn ? "Close" : "Tutup") : "Edit"}</span>
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSaveText} className="flex-1 flex flex-col gap-2.5">
            <div>
              <label
                htmlFor={`${card.id}-title`}
                className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
              >
                {isEn ? "Card Title" : "Judul Kartu"}
              </label>
              <input
                id={`${card.id}-title`}
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="w-full min-h-[38px] px-3 py-1.5 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg focus:border-[var(--accent-gold)]"
              />
            </div>

            <div className="flex-1 flex flex-col">
              <label
                htmlFor={`${card.id}-desc`}
                className="block font-fell text-xs font-semibold text-[var(--text-muted)] mb-1"
              >
                {isEn ? "Description" : "Deskripsi"}
              </label>
              <textarea
                id={`${card.id}-desc`}
                rows={4}
                value={draftDescription}
                onChange={(e) => setDraftDescription(e.target.value)}
                className="w-full flex-1 px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-inset)] border border-[var(--border-control)] rounded-lg focus:border-[var(--accent-gold)] resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(activeTitle);
                  setDraftDescription(activeDescription);
                  setEditing(false);
                }}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] hover:border-[var(--accent-gold)] text-xs font-fell font-semibold text-[var(--text-primary)] inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Cancel" : "Batal"}</span>
              </button>
              <button
                type="submit"
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg border border-[var(--accent-gold)] bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-xs font-fell font-semibold text-[var(--accent-gold-ink)] inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isEn ? "Save" : "Simpan"}</span>
              </button>
            </div>
          </form>
        ) : (
          <div>
            <h2 className="font-fell text-lg font-semibold text-[var(--text-primary)] leading-snug">
              {activeTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-relaxed whitespace-pre-line">
              {activeDescription}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

export default function BusinessIdeasPanel() {
  const { language } = useFilters();
  const isEn = language === "en";
  const [overrides, setOverrides] = useState(() => loadStoredOverrides());

  const handleUpdateCard = (cardId, patch) => {
    const next = {
      ...overrides,
      [cardId]: {
        ...(overrides[cardId] || {}),
        ...patch,
      },
    };
    const persisted = saveStoredOverrides(next);
    if (persisted) {
      setOverrides(next);
    }
    return persisted;
  };

  const handleResetCard = (cardId) => {
    const next = { ...overrides };
    delete next[cardId];
    saveStoredOverrides(next);
    setOverrides(next);
  };

  return (
    <section
      aria-label={isEn ? "Business ideas showcase" : "Kartu ide bisnis"}
      className="flex-1 flex flex-col justify-center"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full items-stretch">
        {DEFAULT_BUSINESS_IDEAS.map((card) => (
          <IdeaCard
            key={card.id}
            card={card}
            isEn={isEn}
            override={overrides[card.id]}
            onUpdateCard={handleUpdateCard}
            onResetCard={handleResetCard}
          />
        ))}
      </div>
    </section>
  );
}
