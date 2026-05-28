import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEFAULT_MAX = 12;
const MAX_FILE_BYTES = 2 * 1024 * 1024;

async function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

interface GeoPointPhotoStripProps {
  images: string[];
  onChange: (next: string[]) => void;
  maxImages?: number;
  compact?: boolean;
  className?: string;
  /** When true, photos cannot be added or removed (e.g. shared trip viewer). */
  readOnly?: boolean;
}

export function GeoPointPhotoStrip({
  images,
  onChange,
  maxImages = DEFAULT_MAX,
  compact = false,
  className,
  readOnly = false,
}: GeoPointPhotoStripProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | null) => {
    if (readOnly) return;
    if (!files?.length) return;
    const capacity = Math.max(0, maxImages - images.length);
    if (capacity === 0) return;

    const next: string[] = [...images];
    for (let i = 0; i < files.length && next.length < maxImages; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      if (file.size > MAX_FILE_BYTES) continue;
      try {
        next.push(await readFileAsDataUrl(file));
      } catch {
        /* skip */
      }
    }
    if (next.length !== images.length) onChange(next);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeAt = (idx: number) => {
    if (readOnly) return;
    onChange(images.filter((_, i) => i !== idx));
  };

  const thumbSize = compact ? "h-12 w-12" : "h-14 w-14";

  return (
    <div className={cn("space-y-2", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => void addFiles(e.target.files)}
        disabled={readOnly}
      />
      <div className="flex flex-wrap items-center gap-2">
        {images.map((src, idx) => (
          <div key={`${idx}-${src.slice(0, 24)}`} className={cn("relative shrink-0 rounded-md overflow-hidden border border-border bg-muted", thumbSize)}>
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-background/90 text-foreground shadow border border-border hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => removeAt(idx)}
              aria-label="Remover imagem"
              disabled={readOnly}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {images.length < maxImages && !readOnly && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn("gap-1.5 border-dashed", compact ? "h-12 px-2 text-xs" : "h-14 px-3")}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="h-4 w-4 shrink-0" />
            {compact ? "Fotos" : "Adicionar fotos"}
          </Button>
        )}
      </div>
      {!compact && (
        <p className="text-[10px] text-muted-foreground">
          Até {maxImages} imagens · máx. 2&nbsp;MB cada (ficam guardadas no roteiro).
        </p>
      )}
    </div>
  );
}
