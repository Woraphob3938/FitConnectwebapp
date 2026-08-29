"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  OPENFREEMAP_STYLE_URL,
  formatDistance,
  formatDuration,
  formatPace,
  routeDistanceM,
  type RoutePoint,
} from "@/lib/geo";

type RecorderStatus = "idle" | "recording" | "paused";
type ActivityKind = "walk" | "run" | "cycle";

type TrainerOption = { id: number; displayName: string };

const KIND_LABEL: Record<ActivityKind, string> = {
  walk: "เดิน",
  run: "วิ่ง",
  cycle: "ปั่นจักรยาน",
};

const LINE_COLOR = "#15803d";

const EMPTY_TRACK = {
  type: "Feature" as const,
  properties: {},
  geometry: { type: "LineString" as const, coordinates: [] as [number, number][] },
};

type Props = {
  /** Active trainers for the optional "trained with" link (Feature: trainer sees client activities). */
  trainers: TrainerOption[];
};

export default function RouteRecorder({ trainers }: Props) {
  const router = useRouter();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("maplibre-gl").Map | null>(null);
  const markerRef = useRef<import("maplibre-gl").Marker | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const pointsRef = useRef<RoutePoint[]>([]);
  const statusRef = useRef<RecorderStatus>("idle");
  const elapsedBaseRef = useRef(0); // accumulated ms from finished recording spans
  const resumeAtRef = useRef<number | null>(null); // ms timestamp of current span start
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [kind, setKind] = useState<ActivityKind>("walk");
  const [trainerId, setTrainerId] = useState<string>("");
  const [pointCount, setPointCount] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [gpsActive, setGpsActive] = useState(false);
  const [saving, setSaving] = useState(false);

  /* ------------------------------ wake lock ------------------------------ */
  function acquireWakeLock() {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
    };
    nav.wakeLock
      ?.request("screen")
      .then((lock) => (wakeLockRef.current = lock))
      .catch(() => {
        // Best-effort: screen lock may still occur; recording continues.
      });
  }

  function releaseWakeLock() {
    wakeLockRef.current?.release().catch(() => {});
    wakeLockRef.current = null;
  }

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && statusRef.current === "recording") {
        acquireWakeLock();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  /* -------------------------------- timer -------------------------------- */
  useEffect(() => {
    if (status !== "recording") return;
    const id = window.setInterval(() => {
      if (resumeAtRef.current !== null) {
        setElapsedMs(elapsedBaseRef.current + (Date.now() - resumeAtRef.current));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  /* --------------------------- route data source -------------------------- */
  function pushRouteToMap(points: RoutePoint[]) {
    const map = mapRef.current;
    if (!map || points.length < 2) return;
    const source = map.getSource("track") as import("maplibre-gl").GeoJSONSource | undefined;
    source?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: points.map(([lng, lat]) => [lng, lat]) },
    });
  }

  function setStatusBoth(next: RecorderStatus) {
    statusRef.current = next;
    setStatus(next);
  }

  /* ------------------------------- GPS feed ------------------------------- */
  function startWatch() {
    if (watchIdRef.current !== null) return;
    setGpsActive(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        if (statusRef.current !== "recording") return;
        const point: RoutePoint = [pos.coords.longitude, pos.coords.latitude, pos.timestamp];
        const prev = pointsRef.current[pointsRef.current.length - 1];
        // Drop duplicate fixes (same spot — likely a cached reading).
        if (prev && prev[0] === point[0] && prev[1] === point[1]) return;
        pointsRef.current.push(point);
        setPointCount(pointsRef.current.length);
        setDistanceM(routeDistanceM(pointsRef.current));

        const map = mapRef.current;
        if (map) {
          map.easeTo({ center: [point[0], point[1]], duration: 600 });
          markerRef.current?.setLngLat([point[0], point[1]]);
          pushRouteToMap(pointsRef.current);
        }
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setError("ไม่ได้รับอนุญาตให้เข้าถึงตำแหน่ง — โปรดเปิดสิทธิ์ GPS ในเบราว์เซอร์");
          pauseRecording();
        }
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
  }

  function stopWatch() {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsActive(false);
  }

  function startRecording() {
    setError(null);
    if (mapRef.current === null) {
      setError("กำลังโหลดแผนที่ ลองอีกครั้งในอีกสักครู่");
      return;
    }
    elapsedBaseRef.current = 0;
    resumeAtRef.current = Date.now();
    setStatusBoth("recording");
    acquireWakeLock();
    startWatch();
  }

  function pauseRecording() {
    if (statusRef.current !== "recording") return;
    if (resumeAtRef.current !== null) {
      elapsedBaseRef.current += Date.now() - resumeAtRef.current;
      resumeAtRef.current = null;
    }
    setStatusBoth("paused");
    stopWatch();
    releaseWakeLock();
  }

  function resumeRecording() {
    if (statusRef.current !== "paused") return;
    resumeAtRef.current = Date.now();
    setStatusBoth("recording");
    acquireWakeLock();
    startWatch();
  }

  function resetRecording() {
    pauseRecording();
    pointsRef.current = [];
    elapsedBaseRef.current = 0;
    resumeAtRef.current = null;
    setPointCount(0);
    setDistanceM(0);
    setElapsedMs(0);
    setStatusBoth("idle");
    const source = mapRef.current?.getSource("track") as import("maplibre-gl").GeoJSONSource | undefined;
    source?.setData(EMPTY_TRACK);
  }

  /* --------------------------------- save --------------------------------- */
  function saveRecording() {
    const points = pointsRef.current;
    if (points.length < 2) {
      setError("เส้นทางสั้นเกินไป — ต้องมีอย่างน้อย 2 จุด");
      return;
    }
    setSaving(true);
    setError(null);
    pauseRecording();
    fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: kind,
        route: points,
        trainerProfileId: trainerId ? Number(trainerId) : undefined,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(`save_failed_${res.status}`);
        const data = (await res.json()) as { id: number };
        router.push(`/activities/${data.id}`);
      })
      .catch(() => {
        setError("บันทึกไม่สำเร็จ ลองอีกครั้ง");
        setSaving(false);
      });
  }

  /* --------------------------------- map ---------------------------------- */
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !mapContainerRef.current) return;

      const map = new maplibre.Map({
        container: mapContainerRef.current,
        style: OPENFREEMAP_STYLE_URL,
        center: [100.5018, 13.7563], // Bangkok default until first GPS fix
        zoom: 14,
      });
      map.addControl(new maplibre.NavigationControl({ showCompass: false }), "bottom-right");
      mapRef.current = map;

      map.on("load", () => {
        map.addSource("track", { type: "geojson", data: EMPTY_TRACK });
        map.addLayer({
          id: "track-line",
          type: "line",
          source: "track",
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": LINE_COLOR, "line-width": 5, "line-opacity": 0.9 },
        });
      });

      markerRef.current = new maplibre.Marker({ color: LINE_COLOR })
        .setLngLat([100.5018, 13.7563])
        .addTo(map);
    })();

    return () => {
      cancelled = true;
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
      markerRef.current?.remove();
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  const canSave = status === "paused" && pointCount >= 2 && !saving;

  return (
    <div className="flex flex-col gap-4">
      {/* Live Map */}
      <div className="relative h-[38vh] min-h-64 w-full overflow-hidden rounded-2xl border border-line shadow-xs sm:h-[48vh]">
        <div ref={mapContainerRef} className="size-full" />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          {gpsActive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur-xs">
              <span className="size-2 animate-pulse rounded-full bg-brand" aria-hidden />
              GPS ทำงานปกติ
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink-muted shadow-sm">
              <span className="size-2 rounded-full bg-ink-muted" aria-hidden />
              GPS ยังไม่เริ่ม
            </span>
          )}
          {status !== "idle" && (
            <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              {KIND_LABEL[kind]}
            </span>
          )}
        </div>
      </div>

      {/* High-Contrast Live Workout HUD Stats */}
      {status !== "idle" ? (
        <div className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-brand/20 bg-brand-tint-soft p-4 sm:gap-4 sm:p-5">
          <div className="text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted sm:text-xs">
              ระยะทาง
            </span>
            <div className="mt-1 text-2xl font-black text-brand sm:text-4xl">
              {formatDistance(distanceM)}
            </div>
          </div>
          <div className="border-x border-line/60 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted sm:text-xs">
              เวลารวม
            </span>
            <div className="mt-1 font-mono text-xl font-bold text-ink sm:text-3xl">
              {formatDuration(elapsedMs / 1000)}
            </div>
          </div>
          <div className="text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted sm:text-xs">
              เพซเฉลี่ย
            </span>
            <div className="mt-1 font-mono text-xl font-bold text-ink sm:text-3xl">
              {formatPace(distanceM, elapsedMs / 1000)}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="ระยะทาง" value="0.00 กม." />
          <StatCard label="เวลารวม" value="00:00" />
          <StatCard label="เพซเฉลี่ย" value="—" />
        </div>
      )}

      {/* Activity kind selector (when idle) */}
      {status === "idle" && (
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-ink">
            เลือกประเภทกิจกรรม
          </label>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="ประเภทกิจกรรม">
            {(Object.keys(KIND_LABEL) as ActivityKind[]).map((k) => {
              const icons = { walk: "🚶", run: "🏃", cycle: "🚴" };
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => setKind(k)}
                  className={`flex h-14 flex-col items-center justify-center rounded-xl border text-sm font-bold transition-all ${
                    kind === k
                      ? "border-brand bg-brand-tint text-brand shadow-xs scale-102"
                      : "border-line bg-background text-ink-muted hover:border-brand/40 hover:bg-surface-muted"
                  }`}
                >
                  <span className="text-lg">{icons[k]}</span>
                  <span className="text-xs leading-none">{KIND_LABEL[k]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Trainer link (optional) */}
      {status !== "recording" && trainers.length > 0 && (
        <div className="rounded-xl border border-line bg-surface-muted p-4">
          <label
            htmlFor="trainer-select"
            className="block text-xs font-semibold uppercase tracking-wide text-ink"
          >
            เทรนเนอร์ที่ร่วมฝึก (ถ้ามี)
          </label>
          <select
            id="trainer-select"
            value={trainerId}
            onChange={(event) => setTrainerId(event.target.value)}
            className="mt-2 h-11 w-full rounded-lg border border-line bg-background px-3 text-sm text-ink focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
          >
            <option value="">ไม่มี — ออกกำลังกายเอง</option>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.displayName}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-ink-muted">
            หากเลือกเทรนเนอร์ กิจกรรมนี้จะแสดงในแดชบอร์ดของเทรนเนอร์ท่านนั้นด้วย
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          ⚠️ {error}
        </p>
      )}

      {/* Big Tactile Workout Controls */}
      <div className="flex flex-col gap-3 sm:flex-row">
        {status === "idle" && (
          <button
            type="button"
            className="inline-flex h-14 w-full items-center justify-center rounded-2xl bg-brand text-lg font-bold text-white shadow-md transition-all hover:bg-brand-bright active:scale-98"
            onClick={startRecording}
          >
            🚀 เริ่มบันทึก {KIND_LABEL[kind]}
          </button>
        )}
        {status === "recording" && (
          <button
            type="button"
            className="inline-flex h-14 w-full items-center justify-center rounded-2xl bg-warning text-lg font-bold text-white shadow-md transition-all hover:bg-amber-600 active:scale-98"
            onClick={pauseRecording}
          >
            ⏸️ พักชั่วคราว
          </button>
        )}
        {status === "paused" && (
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <button
              type="button"
              className="inline-flex h-13 flex-1 items-center justify-center rounded-xl bg-brand text-base font-bold text-white shadow-xs hover:bg-brand-bright active:scale-98"
              onClick={resumeRecording}
            >
              ▶️ บันทึกต่อ
            </button>
            <button
              type="button"
              disabled={!canSave}
              className="inline-flex h-13 flex-1 items-center justify-center rounded-xl bg-ink text-base font-bold text-white shadow-xs hover:bg-neutral-800 disabled:opacity-50 active:scale-98"
              onClick={saveRecording}
            >
              {saving ? "กำลังบันทึก…" : "💾 สรุป & บันทึกกิจกรรม"}
            </button>
            <button
              type="button"
              className="inline-flex h-13 items-center justify-center rounded-xl border border-line px-5 text-sm font-semibold text-ink-muted hover:bg-surface-muted hover:text-danger active:scale-98"
              onClick={resetRecording}
            >
              ล้างเส้นทาง
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-ink-muted">
        {pointCount > 0
          ? `📍 บันทึกพิกัดแล้ว ${pointCount} จุด · ระบบป้องกันหน้าจอปิดอัตโนมัติทำงานอยู่`
          : "เปิด GPS บนเบราว์เซอร์ แล้วเส้นทางของคุณจะถูกวาดบนแผนที่สดแบบเรียลไทม์"}
      </p>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-brand-tint-soft p-3 text-center sm:p-4">
      <div className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">{label}</div>
      <div className="mt-1 text-lg font-black text-ink sm:text-2xl">{value}</div>
    </div>
  );
}
