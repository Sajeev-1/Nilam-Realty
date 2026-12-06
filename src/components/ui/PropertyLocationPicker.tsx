"use client";

import { APIProvider, Map, Marker, type MapMouseEvent } from "@vis.gl/react-google-maps";
import { MockMap } from "@/components/ui/MockMap";
import { cn } from "@/lib/utils";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

/** Roughly centers Sri Lanka when no pin has been placed yet. */
const SRI_LANKA_CENTER = { lat: 7.8731, lng: 80.7718 };

type LatLng = { lat: number; lng: number };

type PropertyLocationPickerProps = {
  value: LatLng | null;
  onChange: (value: LatLng) => void;
  className?: string;
};

/**
 * Interactive Google Map used on the "Pin the general area" step of the
 * property form. Click (or drag the pin) to set the property's approximate
 * coordinates — falls back to the decorative MockMap if no API key is
 * configured, so local dev without Maps set up still works.
 */
export function PropertyLocationPicker({
  value,
  onChange,
  className,
}: PropertyLocationPickerProps) {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <MockMap
        label="Google Maps is not configured"
        sublabel="Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to enable pin placement"
        className={className}
      />
    );
  }

  const handleClick = (e: MapMouseEvent) => {
    if (e.detail.latLng) onChange(e.detail.latLng);
  };

  return (
    <div
      className={cn(
        // Map fills its container via height:100%, which only resolves
        // against an ancestor with an explicit (non-auto) height — h-64
        // guarantees that regardless of what the caller passes in className.
        "h-64 overflow-hidden rounded-2xl border border-slate-200",
        className
      )}
    >
      <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
        <Map
          className="size-full"
          defaultCenter={value ?? SRI_LANKA_CENTER}
          defaultZoom={value ? 16 : 8}
          gestureHandling="greedy"
          disableDefaultUI={false}
          fullscreenControl={false}
          streetViewControl={false}
          mapTypeControl={false}
          onClick={handleClick}
        >
          {value && (
            <Marker
              position={value}
              draggable
              onDragEnd={(e) => {
                if (e.latLng) onChange({ lat: e.latLng.lat(), lng: e.latLng.lng() });
              }}
            />
          )}
        </Map>
      </APIProvider>
    </div>
  );
}
