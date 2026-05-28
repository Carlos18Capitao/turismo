/**
 * Extrai YYYY-MM-DD de valores vindos da API (string ISO, objeto, etc.).
 * Prioridade ao prefixo de data do ISO — alinha-se ao valor guardado em colunas SQL `date`.
 */
const ISO_DATE_HEAD = /^(\d{4}-\d{2}-\d{2})/;

export function toTripDateKey(v: unknown): string | null {
  if (v == null || v === "") return null;

  if (typeof v === "object" && v !== null && "year" in v && "month" in v && "day" in v) {
    const o = v as { year: number; month: number; day: number };
    const { year: y, month: m, day: d } = o;
    if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  const s = String(v).trim();
  if (!s || s === "[object Object]") return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  const head = s.match(ISO_DATE_HEAD);
  if (head) return head[1];

  const t = Date.parse(s);
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString().slice(0, 10);
}

/** True se ambas as datas existem e fim >= início (ordem lexical YYYY-MM-DD). */
export function tripDateKeysAreValidOrder(start: string | null, end: string | null): boolean {
  return !!start && !!end && start <= end;
}

/**
 * Interpreta data (`YYYY-MM-DD`) ou data-hora local (`YYYY-MM-DDTHH:mm`, `YYYY-MM-DD HH:mm`, segundos opcionais).
 * Normaliza espaço entre data e hora (comum em PostgreSQL / respostas JSON) para `T` antes de construir o instante.
 */
export function parseFlexibleLocalDateTime(s: string): number | null {
  let x = s.trim();
  if (!x) return null;

  // "2026-05-10 00:00" ou "2026-05-10 00:00:00" → formato ISO local
  if (/^\d{4}-\d{2}-\d{2}\s+\d/.test(x)) {
    x = x.replace(/\s+/, "T");
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(x)) {
    const ms = new Date(`${x}T00:00:00`).getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(x)) {
    const withSec = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})$/.test(x) ? `${x}:00` : x;
    const ms = new Date(withSec).getTime();
    return Number.isNaN(ms) ? null : ms;
  }
  const ms = Date.parse(x);
  return Number.isNaN(ms) ? null : ms;
}

/** Início e fim obrigatórios, com fim não anterior ao início (por instante). */
export function catalogDateTimeStringsAreValidOrder(start: string, end: string): boolean {
  const a = parseFlexibleLocalDateTime(start);
  const b = parseFlexibleLocalDateTime(end);
  if (a === null || b === null) return false;
  return a <= b;
}

/** Valor vindo da API / JSON (string com espaço ou T; evita falhas de trim em não-strings). */
export function catalogDateTimeStringFromUnknown(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  return String(v).trim();
}

/** Valor para `<input type="datetime-local" />` (sem segundos). */
export function msToDateTimeLocalValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Garante string aceite por `datetime-local` (corta segundos/Z se existirem). */
export function toDateTimeLocalInputValue(raw: string): string {
  const x = raw.trim();
  if (!x) return "";
  const m = x.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}):(\d{2})/);
  if (m) return `${m[1]}T${m[2]}:${m[3]}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(x)) return `${x}T00:00`;
  const ms = parseFlexibleLocalDateTime(x);
  return ms === null ? "" : msToDateTimeLocalValue(ms);
}

export function formatCatalogDateTimeHuman(raw: unknown): string {
  const s = catalogDateTimeStringFromUnknown(raw);
  if (!s) return "—";
  if (parseFlexibleLocalDateTime(s) === null) return s;
  return s.includes("T") ? s.replace("T", " ") : s;
}

/** Normaliza valor legacy só-data ou ISO completo para o formato de `datetime-local`. */
export function coerceCatalogDateTimeForForm(raw: string, role: "start" | "end"): string {
  const x = raw.trim();
  if (!x) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(x)) {
    return role === "start" ? `${x}T00:00` : `${x}T23:59`;
  }
  return toDateTimeLocalInputValue(x);
}
