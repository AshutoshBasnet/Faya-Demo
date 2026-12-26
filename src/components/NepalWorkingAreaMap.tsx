"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  FolderKanban,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";
import { PROJECT_STATUS_META, formatNPR } from "@/lib/format";

interface DistrictFeature {
  type: "Feature";
  properties: {
    DIST_EN: string;
    DIST_PCODE: string;
    ADM1_EN: string;
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
}

interface FeatureCollection {
  type: "FeatureCollection";
  features: DistrictFeature[];
}

const PROVINCE_META: Record<string, { name: string; short: string; color: string }> = {
  "1": { name: "Koshi Province", short: "Koshi", color: "#0f5c6e" },
  "2": { name: "Madhesh Province", short: "Madhesh", color: "#663e9e" },
  "3": { name: "Bagmati Province", short: "Bagmati", color: "#c72c53" },
  "4": { name: "Gandaki Province", short: "Gandaki", color: "#fb9167" },
  "5": { name: "Lumbini Province", short: "Lumbini", color: "#78c192" },
  "6": { name: "Karnali Province", short: "Karnali", color: "#a76d00" },
  "7": { name: "Sudurpashchim Province", short: "Sudurpashchim", color: "#b969be" },
};

// Legend order matches cdcdoti.org screenshot
const LEGEND_PROVINCE_ORDER = ["3", "4", "6", "1", "5", "2", "7"];

const ACTIVE_BLUE = "#01923F";

// Map projection settings tailored for Nepal (equirectangular cos(28.3°N))
const SVG_W = 1000;
const SVG_H = 540;
const PAD = 22;

function normalizeDistrictKey(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z]/g, "");
}

function projectRings(
  rings: number[][][],
  toX: (lng: number) => number,
  toY: (lat: number) => number
): string {
  return rings
    .map((ring) =>
      ring
        .map((pt, i) => `${i === 0 ? "M" : "L"}${toX(pt[0]).toFixed(1)},${toY(pt[1]).toFixed(1)}`)
        .join(" ") + " Z"
    )
    .join(" ");
}

function ringCentroid(ring: number[][], toX: (lng: number) => number, toY: (lat: number) => number): { x: number; y: number } {
  let sx = 0;
  let sy = 0;
  const n = ring.length || 1;
  for (const pt of ring) {
    sx += toX(pt[0]);
    sy += toY(pt[1]);
  }
  return { x: sx / n, y: sy / n };
}

export function NepalWorkingAreaMap() {
  const { state } = useFayaStore();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [geo, setGeo] = useState<FeatureCollection | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ mx: number; my: number; px: number; py: number } | null>(null);

  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [spotlitProvince, setSpotlitProvince] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/data/nepal-districts.geojson")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load GeoJSON");
        return res.json() as Promise<FeatureCollection>;
      })
      .then((data) => {
        if (active) setGeo(data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Build project lookup by normalized district name so Admin CMS additions light up the map live
  const projectsByDistrict = useMemo(() => {
    const map = new Map<string, typeof state.projects>();
    for (const proj of state.projects) {
      const key = normalizeDistrictKey(proj.targetDistrict);
      const list = map.get(key) ?? [];
      list.push(proj);
      map.set(key, list);
    }
    return map;
  }, [state.projects]);

  // Compute SVG paths & centroids from real Nepal GeoJSON bounds
  const projected = useMemo(() => {
    if (!geo) return [];
    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    const visitRing = (ring: number[][]) => {
      for (const [lng, lat] of ring) {
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    };

    for (const f of geo.features) {
      if (f.geometry.type === "Polygon") {
        (f.geometry.coordinates as number[][][]).forEach(visitRing);
      } else {
        (f.geometry.coordinates as number[][][][]).forEach((poly) => poly.forEach(visitRing));
      }
    }

    const midLatRad = (((minLat + maxLat) / 2) * Math.PI) / 180;
    const cosLat = Math.cos(midLatRad);
    const geoW = (maxLng - minLng) * cosLat;
    const geoH = maxLat - minLat;

    const scale = Math.min((SVG_W - PAD * 2) / geoW, (SVG_H - PAD * 2) / geoH);
    const offsetX = (SVG_W - geoW * scale) / 2;
    const offsetY = (SVG_H - geoH * scale) / 2;

    const toX = (lng: number) => offsetX + (lng - minLng) * cosLat * scale;
    const toY = (lat: number) => offsetY + (maxLat - lat) * scale;

    return geo.features.map((f) => {
      const d =
        f.geometry.type === "Polygon"
          ? projectRings(f.geometry.coordinates as number[][][], toX, toY)
          : (f.geometry.coordinates as number[][][][])
              .map((poly) => projectRings(poly, toX, toY))
              .join(" ");
      const primaryRing =
        f.geometry.type === "Polygon"
          ? (f.geometry.coordinates as number[][][])[0]
          : (f.geometry.coordinates as number[][][][])[0][0];
      const centroid = ringCentroid(primaryRing, toX, toY);
      return {
        code: f.properties.DIST_PCODE,
        name: f.properties.DIST_EN,
        normName: normalizeDistrictKey(f.properties.DIST_EN),
        provinceId: String(f.properties.ADM1_EN),
        d,
        centroid,
      };
    });
  }, [geo]);

  const activeDistrictCount = useMemo(
    () =>
      projected.filter((p) => (projectsByDistrict.get(p.normName)?.length ?? 0) > 0)
        .length,
    [projected, projectsByDistrict]
  );

  const hoveredDistrict = useMemo(
    () => projected.find((p) => p.code === hoveredCode) ?? null,
    [projected, hoveredCode]
  );

  const selectedDistrict = useMemo(
    () => projected.find((p) => p.code === selectedCode) ?? null,
    [projected, selectedCode]
  );

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(3.5, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    setDragging(true);
    dragStartRef.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    if (dragging && dragStartRef.current) {
      const dx = e.clientX - dragStartRef.current.mx;
      const dy = e.clientY - dragStartRef.current.my;
      setPan({ x: dragStartRef.current.px + dx, y: dragStartRef.current.py + dy });
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const selectedProjects = selectedDistrict
    ? projectsByDistrict.get(selectedDistrict.normName) ?? []
    : [];
  const selectedBudget = selectedProjects.reduce((s, p) => s + p.budgetNPR, 0);

  return (
    <section
      id="where-we-work"
      className="py-16 sm:py-20 bg-white border-t border-[#dce6df] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Title */}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#062818] text-center mb-8">
          Our Working Areas
        </h2>

        {/* Sub-header row matching screenshot */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#062818] leading-tight">
              Nepal District Map
            </h3>
            <p className="text-xs sm:text-sm text-[#5f6b7a] mt-0.5">
              Select a district to view details
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#eef2f6] text-[#475569] px-3.5 py-1 text-xs font-semibold">
              7 Provinces
            </span>
            <span className="inline-flex items-center rounded-full bg-[#eaf7ef] text-[#01923F] px-3.5 py-1 text-xs font-semibold">
              77 Major Districts
            </span>
            {activeDistrictCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#01923F] text-white px-3.5 py-1 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                {activeDistrictCount} Active
              </span>
            )}
          </div>
        </div>

        {/* Interactive Map Surface */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            handlePointerUp();
            setHoveredCode(null);
          }}
          className={`relative w-full overflow-hidden rounded-2xl bg-white select-none touch-none ${
            zoom > 1 ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-default"
          }`}
        >
          {/* Top-left Zoom Controls (+ / -) */}
          <div className="absolute top-3 left-3 z-20 flex flex-col bg-white rounded-md border border-slate-300 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => handleZoom(0.45)}
              aria-label="Zoom in"
              className="w-8 h-8 flex items-center justify-center text-[#062818] hover:bg-[#eaf7ef] border-b border-slate-200 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-0.45)}
              aria-label="Zoom out"
              disabled={zoom <= 1}
              className="w-8 h-8 flex items-center justify-center text-[#062818] hover:bg-[#eaf7ef] disabled:opacity-40 disabled:hover:bg-white transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            {zoom > 1 && (
              <button
                type="button"
                onClick={resetView}
                aria-label="Reset map zoom"
                className="w-8 h-8 flex items-center justify-center text-[#01923F] hover:bg-[#eaf7ef] border-t border-slate-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Top-right Compass Rose (matches screenshot) */}
          <div
            className="hidden sm:flex absolute top-4 right-4 z-20 w-[76px] h-[76px] rounded-full bg-white shadow-[0_3px_14px_rgba(6,40,24,0.12)] border border-slate-200 items-center justify-center pointer-events-none"
            aria-hidden="true"
          >
            <div className="relative w-full h-full">
              <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#DA251C]" />
              <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#DA251C] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                N
              </span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#475569]">
                W
              </span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#475569]">
                E
              </span>
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#475569]">
                S
              </span>
            </div>
          </div>

          {/* Map Canvas */}
          {loadError ? (
            <div className="h-[320px] sm:h-[440px] flex items-center justify-center text-sm text-[#5f6b7a] bg-[#f8fafc] border border-[#dce6df] rounded-2xl">
              Could not load Nepal district boundaries (`/data/nepal-districts.geojson`).
            </div>
          ) : !geo ? (
            <div className="h-[320px] sm:h-[440px] flex flex-col items-center justify-center gap-2 bg-[#f8fafc] rounded-2xl animate-pulse">
              <MapPin className="w-7 h-7 text-[#01923F]/50" />
              <p className="text-xs font-medium text-[#5f6b7a]">
                Loading all 77 Nepal districts...
              </p>
            </div>
          ) : (
            <div className="w-full py-4 sm:py-6 flex items-center justify-center">
              <svg
                viewBox={`0 0 ${SVG_W} ${SVG_H}`}
                className="w-full h-auto max-h-[500px] transition-transform duration-200 ease-out"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: "center center",
                }}
                role="img"
                aria-label="Interactive 77-district map of Nepal showing FAYA Nepal active working districts"
              >
                {/* All 77 District Polygons */}
                {projected.map((dist) => {
                  const distProjects = projectsByDistrict.get(dist.normName) ?? [];
                  const isActive = distProjects.length > 0;
                  const prov = PROVINCE_META[dist.provinceId];
                  const fill = isActive ? ACTIVE_BLUE : prov?.color ?? "#cbd5e1";
                  const dimmed =
                    spotlitProvince !== null &&
                    !isActive &&
                    dist.provinceId !== spotlitProvince;
                  const isSelected = selectedCode === dist.code;

                  return (
                    <path
                      key={dist.code}
                      d={dist.d}
                      fill={fill}
                      fillOpacity={dimmed ? 0.25 : 1}
                      stroke={isSelected ? "#062818" : "#0b192c"}
                      strokeWidth={isSelected ? 2.4 : 0.75}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-[fill-opacity,filter] duration-150 outline-none focus:outline-none"
                      style={{
                        filter:
                          isActive && hoveredCode === dist.code
                            ? "brightness(1.12)"
                            : undefined,
                      }}
                      onMouseEnter={() => setHoveredCode(dist.code)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCode((prev) => (prev === dist.code ? null : dist.code));
                      }}
                    />
                  );
                })}

                {/* Re-render hovered district stroke on top for ultra-sharp black highlight border */}
                {hoveredDistrict && (
                  <path
                    d={hoveredDistrict.d}
                    fill="none"
                    stroke="#062818"
                    strokeWidth={2.6}
                    strokeLinejoin="round"
                    className="pointer-events-none"
                  />
                )}

                {/* Re-render selected district stroke on top */}
                {selectedDistrict && (
                  <path
                    d={selectedDistrict.d}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth={3.4}
                    strokeLinejoin="round"
                    className="pointer-events-none"
                  />
                )}
                {selectedDistrict && (
                  <path
                    d={selectedDistrict.d}
                    fill="none"
                    stroke="#062818"
                    strokeWidth={1.8}
                    strokeLinejoin="round"
                    className="pointer-events-none"
                  />
                )}
              </svg>
            </div>
          )}

          {/* Floating Hover Tooltip (matches screenshot Lamjung/Gandaki style) */}
          {hoveredDistrict && !dragging && (
            <div
              className="pointer-events-none absolute z-30 rounded-lg bg-white border border-slate-200 shadow-[0_6px_22px_rgba(6,40,24,0.18)] px-3 py-2 min-w-[120px] -translate-x-1/2 -translate-y-[120%]"
              style={{
                left: Math.min(
                  Math.max(tooltipPos.x, 76),
                  (containerRef.current?.clientWidth || 600) - 76
                ),
                top: Math.max(tooltipPos.y, 68),
              }}
            >
              <p className="text-sm font-bold text-[#062818] leading-tight whitespace-nowrap">
                {hoveredDistrict.name}
              </p>
              <p className="text-xs text-[#5f6b7a] leading-tight mt-0.5 whitespace-nowrap">
                {PROVINCE_META[hoveredDistrict.provinceId]?.short || "Nepal"}
              </p>
              {(() => {
                const list = projectsByDistrict.get(hoveredDistrict.normName) ?? [];
                if (list.length === 0) return null;
                return (
                  <p className="text-[11px] font-bold text-[#01923F] mt-1 whitespace-nowrap">
                    {list.length} {list.length === 1 ? "project" : "projects"} · click details
                  </p>
                );
              })()}
            </div>
          )}
        </div>

        {/* Interactive District Details Card (opens on click) */}
        {selectedDistrict && (
          <div className="mt-5 rounded-2xl border border-[#01923F]/30 bg-[#eaf7ef]/55 p-5 sm:p-6 shadow-sm animate-in fade-in duration-150">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      selectedProjects.length > 0
                        ? "bg-[#01923F] text-white"
                        : "bg-white text-[#5f6b7a] border border-slate-300"
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    {selectedProjects.length > 0
                      ? "Active Working District"
                      : "Not Yet Active"}
                  </span>
                  <span className="text-xs font-medium text-[#5f6b7a]">
                    {PROVINCE_META[selectedDistrict.provinceId]?.name} · Code{" "}
                    {selectedDistrict.code}
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#062818]">
                  {selectedDistrict.name} District
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                aria-label="Close district details"
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[#062818] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedProjects.length > 0 ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#062818] bg-white rounded-lg border border-[#cfe9d8] px-3 py-1.5">
                    <FolderKanban className="w-4 h-4 text-[#01923F]" />
                    {selectedProjects.length}{" "}
                    {selectedProjects.length === 1 ? "Project" : "Projects"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#01923F] bg-white rounded-lg border border-[#cfe9d8] px-3 py-1.5">
                    <Banknote className="w-4 h-4 text-[#01923F]" />
                    Total Budget: {formatNPR(selectedBudget)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {selectedProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-xl bg-white border border-[#cfe9d8] p-3.5"
                    >
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold mb-1.5 ${
                          PROJECT_STATUS_META[proj.status].badgeClass
                        }`}
                      >
                        {PROJECT_STATUS_META[proj.status].label}
                      </span>
                      <p className="font-semibold text-sm text-[#062818] leading-snug line-clamp-2">
                        {proj.title}
                      </p>
                      <p className="text-xs text-[#5f6b7a] mt-1">
                        {proj.donorName} · {formatNPR(proj.budgetNPR)}
                      </p>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/programs?district=${encodeURIComponent(selectedDistrict.name)}`}
                  className="inline-flex items-center gap-2 rounded-md bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-4 py-2.5 transition-colors"
                >
                  View All {selectedDistrict.name} Projects
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-[#5f6b7a]">
                  FAYA Nepal does not currently have active projects in{" "}
                  <strong>{selectedDistrict.name}</strong>. Add a project in{" "}
                  <em>Admin CMS</em> targeting {selectedDistrict.name} to see it turn
                  active on this map live.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#01923F] bg-white text-[#01923F] hover:bg-[#01923F] hover:text-white text-xs sm:text-sm font-semibold px-4 py-2 shrink-0 transition-colors"
                >
                  Partner in {selectedDistrict.name}
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Legend (exact structure from screenshot) */}
        <div className="mt-6 space-y-2.5 text-xs sm:text-[13px] text-[#475569]">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-[2px] shrink-0"
              style={{ backgroundColor: ACTIVE_BLUE }}
            />
            <span className="font-medium text-[#334155]">
              Active working district — click for details
            </span>
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5f6b7a] pt-1">
            Not yet active, coloured by province:
          </p>

          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
            onMouseLeave={() => setSpotlitProvince(null)}
          >
            {LEGEND_PROVINCE_ORDER.map((id) => {
              const prov = PROVINCE_META[id];
              return (
                <button
                  key={id}
                  type="button"
                  onMouseEnter={() => setSpotlitProvince(id)}
                  onFocus={() => setSpotlitProvince(id)}
                  onBlur={() => setSpotlitProvince(null)}
                  className={`inline-flex items-center gap-2 transition-opacity cursor-pointer ${
                    spotlitProvince && spotlitProvince !== id
                      ? "opacity-45"
                      : "opacity-100"
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-[2px] shrink-0"
                    style={{ backgroundColor: prov.color }}
                  />
                  <span className="text-[#475569]">{prov.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Centered Pill CTA Button (matches screenshot) */}
        <div className="mt-9 flex justify-center">
          <Link
            href="/programs"
            className="inline-flex items-center justify-center rounded-full border-2 border-[#01923F] bg-white hover:bg-[#01923F] text-[#01923F] hover:text-white font-bold text-sm px-8 py-3 transition-colors"
          >
            More About Our Coverage
          </Link>
        </div>
      </div>
    </section>
  );
}
