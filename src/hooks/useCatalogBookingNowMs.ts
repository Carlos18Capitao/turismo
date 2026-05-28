import { useEffect, useState } from "react";

const DEFAULT_MS = 30_000;

/**
 * “Agora” para regras do motor de reservas, atualizado ao voltar ao separador
 * e a cada intervalo — sem isto a lista fica congelada até haver interação na página.
 */
export function useCatalogBookingNowMs(intervalMs: number = DEFAULT_MS): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    const onVis = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [intervalMs]);

  return now;
}
