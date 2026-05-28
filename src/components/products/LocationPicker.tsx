import { useState, useCallback, useEffect } from "react";
import { MapPin, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductLocation } from "@/types/product";
import { getStaticMapImageUrl } from "@/lib/staticMap";
import { searchLocations, type GeocodingResult } from "@/lib/geocoding";

interface LocationPickerProps {
  location?: ProductLocation;
  onLocationChange: (location: ProductLocation | undefined) => void;
  /** Prefills the search field when nothing is selected (e.g. text saved without coordinates). */
  searchHint?: string;
  placeholder?: string;
}

export const LocationPicker = ({
  location,
  onLocationChange,
  searchHint,
  placeholder = "Pesquisar localização em Angola...",
}: LocationPickerProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodingResult[]>([]);

  useEffect(() => {
    if (location) return;
    setSearchQuery(searchHint ?? "");
  }, [location, searchHint]);

  const searchLocation = useCallback(async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const data = await searchLocations(q, "ao", 5);
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, [searchQuery]);

  const selectResult = (result: GeocodingResult) => {
    onLocationChange({
      lat: result.lat,
      lng: result.lng,
      name: result.displayName.split(",")[0].trim(),
      address: result.displayName,
      imageUrl: getStaticMapImageUrl(result.lat, result.lng),
    });
    setResults([]);
    setSearchQuery("");
  };

  return (
    <div className="space-y-2">
      {location ? (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-border">
          <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">{location.name}</p>
            {location.address && (
              <p className="text-xs text-muted-foreground truncate">{location.address}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
            </p>
          </div>
          <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => onLocationChange(undefined)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={placeholder}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void searchLocation(); } }}
            />
            <Button type="button" variant="outline" onClick={() => void searchLocation()} disabled={searching}>
              <Search className="w-4 h-4" />
            </Button>
          </div>

          {results.length > 0 && (
            <div className="border border-border rounded-lg overflow-hidden bg-card">
              {results.map((r) => (
                <button
                  key={`${r.lat}-${r.lng}-${r.displayName}`}
                  type="button"
                  onClick={() => selectResult(r)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted/50 transition-colors border-b border-border last:border-b-0 flex items-center gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate">{r.displayName}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
