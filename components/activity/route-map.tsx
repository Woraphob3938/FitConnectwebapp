"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { OPENFREEMAP_STYLE_URL, type RoutePoint } from "@/lib/geo";

const LINE_COLOR = "#15803d";

/** Renders a saved GPS route (read-only): fitted line + start/end markers. */
export default function RouteMap({ route }: { route: RoutePoint[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);

  useEffect(() => {
    if (containerRef.current === null || route.length < 2) return;
    let cancelled = false;

    void (async () => {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !containerRef.current) return;

      const coordinates = route.map(([lng, lat]) => [lng, lat] as [number, number]);
      const map = new maplibre.Map({
        container: containerRef.current,
        style: OPENFREEMAP_STYLE_URL,
      });
      mapRef.current = map;
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), "bottom-right");

      map.on("load", () => {
        map.addSource("route", {
          type: "geojson",
          data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates } },
        });
        map.addLayer({
          id: "route-line",
          type: "line",
          source: "route",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": LINE_COLOR, "line-width": 5, "line-opacity": 0.9 },
        });

        const bounds = coordinates.reduce(
          (b, c) => b.extend(c),
          new maplibre.LngLatBounds(coordinates[0], coordinates[0]),
        );
        map.fitBounds(bounds, { padding: 48, maxZoom: 17 });

        new maplibre.Marker({ color: "#16a34a" }).setLngLat(coordinates[0]).addTo(map);
        new maplibre.Marker({ color: "#111827" })
          .setLngLat(coordinates[coordinates.length - 1])
          .addTo(map);
      });
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [route]);

  if (route.length < 2) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-line bg-surface-muted text-sm text-ink-muted">
        เส้นทางนี้มีจุดบันทึกไม่เพียงพอสำหรับการแสดงผล
      </div>
    );
  }

  return (
    <div className="relative h-[45vh] min-h-64 w-full overflow-hidden rounded-xl border border-line sm:h-[55vh]">
      <div ref={containerRef} className="size-full" />
    </div>
  );
}
