import React, { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Navigation, MapPin } from "lucide-react";
import { FormField, FormItem, FormControl, FormMessage } from "@/components/ui/form";

const toNum = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const fetchAddress = async (latitude, longitude) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`
    );
    if (!res.ok) return "";
    const json = await res.json();
    return json.display_name || "";
  } catch (e) {
    console.error("Reverse geocode error:", e);
    return "";
  }
};

export default function GeolocationField({ name, label, required }) {
  const { control } = useFormContext();
  const [loadingAction, setLoadingAction] = useState(null);
  const isLoading = loadingAction !== null;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const raw = field.value || {};
        const lat = raw.latitude ?? raw.lat ?? "";
        const lng = raw.longitude ?? raw.lng ?? "";
        const emit = (nextLat, nextLng) => {
          if (nextLat === "" && nextLng === "") {
            field.onChange(undefined);
            return;
          }
          field.onChange({ latitude: toNum(nextLat), longitude: toNum(nextLng) });
        };
        const showAddressForCoords = async (latitude, longitude) => {
          field.onChange({ latitude, longitude });
          const address = await fetchAddress(latitude, longitude);
          field.onChange({ latitude, longitude, ...(address ? { address } : {}) });
          if (!address) alert("Address sapadla nahi. Internet / lat-lng tapasa.");
        };
        const handleLocateMe = async () => {
          const latNum = toNum(lat);
          const lngNum = toNum(lng);

          if (latNum === null || lngNum === null) {
            alert("Aadhi Latitude ani Longitude taka, kinva 'Use current location' daba.");
            return;
          }

          setLoadingAction("locate");
          await showAddressForCoords(latNum, lngNum);
          setLoadingAction(null);
        };
        const handleUseCurrentLocation = () => {
          if (!("geolocation" in navigator)) {
            alert("Geolocation is not supported by your browser.");
            return;
          }
          if (!window.isSecureContext) {
            alert("Location only works on https:// or localhost.");
            return;
          }

          setLoadingAction("current");

          navigator.geolocation.getCurrentPosition(
            async (position) => {
              await showAddressForCoords(
                Number(position.coords.latitude.toFixed(6)),
                Number(position.coords.longitude.toFixed(6))
              );
              setLoadingAction(null);
            },
            (error) => {
              setLoadingAction(null);
              console.error("Geolocation error:", error.code, error.message);
              if (error.code === 1) alert("Location permission blocked. Allow it from the lock icon in the address bar, then refresh.");
              else if (error.code === 2) alert("Location unavailable. Turn ON Windows Location.");
              else alert("Location request timed out. Try again.");
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
          );
        };

        const inputCls =
          "flex h-8 min-h-8 py-0 w-full rounded-md border border-input bg-background pl-10 pr-2 text-sm text-foreground shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&::-webkit-inner-spin-button]:appearance-none";

        const btnCls =
          "flex h-8 min-h-8 py-0 px-3 items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 shrink-0 shadow-sm";

        return (
          <FormItem className="w-full gap-0">
            {label && (
              <label className="text-[12px] font-medium text-foreground/90 text-start block">
                {label} {required && <span className="text-destructive">*</span>}
              </label>
            )}
            <FormControl>
              <div className="flex w-full flex-col gap-1.5">
                {raw.address && (
                  <div className="flex items-start gap-1.5 rounded-md border border-input bg-muted/40 px-2.5 py-1.5">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-primary" />
                    <p className="text-[12px] text-foreground/90 text-start leading-snug">
                      {raw.address}
                    </p>
                  </div>
                )}
                <div className="flex w-full flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[140px]">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">Lat:</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="Latitude"
                      value={lat}
                      onChange={(e) => emit(e.target.value, lng)}
                      className={inputCls}
                    />
                  </div>
                  <div className="relative flex-1 min-w-[140px]">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">Lng:</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="Longitude"
                      value={lng}
                      onChange={(e) => emit(lat, e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleLocateMe}
                    disabled={isLoading}
                    title="Show the location of the entered latitude / longitude"
                    className={btnCls}
                  >
                    {loadingAction === "locate" ? (
                      <span className="animate-pulse">Locating...</span>
                    ) : (
                      <>
                        <Navigation className="w-3.5 h-3.5 mr-1.5" />
                        Locate Me
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isLoading}
                    title="Use my current location"
                    className={btnCls}
                  >
                    {loadingAction === "current" ? (
                      <span className="animate-pulse">Detecting...</span>
                    ) : (
                      <>
                        <MapPin className="w-3.5 h-3.5 mr-1.5" />
                        Use current location
                      </>
                    )}
                  </button>
                </div>
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}