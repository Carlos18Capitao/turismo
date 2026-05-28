import { useState, useCallback, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductLocation } from "@/types/product";
import { searchLocations, GeocodingResult } from "@/lib/geocoding";
import { getStaticMapImageUrl } from "@/lib/staticMap";

interface LocationSearchInputProps {
  label: string;
  placeholder?: string;
  value?: string;
  location?: ProductLocation;
  onLocationSelect: (name: string, location: ProductLocation) => void;
  onClear?: () => void;
}

export const LocationSearchInput = ({
  label,
  placeholder = "Pesquisar localização...",
  value = "",
  location,
  onLocationSelect,
  onClear,
}: LocationSearchInputProps) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const [panelRect, setPanelRect] = useState<{ top: number; left: number; width: number } | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const syncPanelPosition = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPanelRect({ top: r.bottom + 4, left: r.left, width: r.width });
  }, []);

  useLayoutEffect(() => {
    if (!showSuggestions || suggestions.length === 0) {
      setPanelRect(null);
      return;
    }

    syncPanelPosition();
    const ro = anchorRef.current ? new ResizeObserver(syncPanelPosition) : null;
    if (anchorRef.current) ro?.observe(anchorRef.current);

    window.addEventListener("scroll", syncPanelPosition, true);
    window.addEventListener("resize", syncPanelPosition);

    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", syncPanelPosition, true);
      window.removeEventListener("resize", syncPanelPosition);
    };
  }, [showSuggestions, suggestions, syncPanelPosition]);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    setSearching(true);
    const results = await searchLocations(q, "ao", 5);
    setSuggestions(results);
    setShowSuggestions(results.length > 0);
    setSearching(false);
  }, []);

  const handleChange = (val: string) => {
    setQuery(val);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => search(val), 500);
  };

  const selectSuggestion = (s: GeocodingResult) => {
    const shortName = s.displayName.split(",").slice(0, 2).join(",").trim();
    setQuery(shortName);
    setShowSuggestions(false);
    setSuggestions([]);
    onLocationSelect(shortName, {
      lat: s.lat,
      lng: s.lng,
      name: shortName,
      address: s.displayName,
      imageUrl: getStaticMapImageUrl(s.lat, s.lng),
    });
  };

  const handleClear = () => {
    setQuery("");
    setSuggestions([]);
    onClear?.();
  };

  const suggestionsOpen = showSuggestions && suggestions.length > 0 && panelRect;

  const suggestionList = suggestionsOpen ? (
    <div
      className="z-[200] max-h-48 overflow-y-auto rounded-md border border-border bg-popover shadow-lg"
      style={{
        position: "fixed",
        top: panelRect.top,
        left: panelRect.left,
        width: panelRect.width,
      }}
      role="listbox"
    >
      {suggestions.map((s) => (
        <button
          key={`${s.lat}-${s.lng}-${s.displayName}`}
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
          role="option"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => selectSuggestion(s)}
        >
          <Search className="h-3 w-3 shrink-0 text-muted-foreground" />
          <span className="truncate">{s.displayName}</span>
        </button>
      ))}
    </div>
  ) : null;

  return (
    <div className="relative">
      <label className="mb-1 block text-xs text-muted-foreground">{label}</label>
      <div className="relative" ref={anchorRef}>
        <Input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        />
        {searching && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
        {!searching && location && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2"
            onClick={handleClear}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>
      {location && (
        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </p>
      )}
      {typeof document !== "undefined" && suggestionList && createPortal(suggestionList, document.body)}
    </div>
  );
};
