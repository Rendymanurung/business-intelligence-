import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box, Globe, Pause, Play, RotateCcw } from "lucide-react";
import { useFilters } from "../../context/FilterContext";
import {
  aggregateGenreDecadeMatrix,
  aggregateRegionalGlobeNodes,
  formatInteger,
  formatMillions,
  formatPercent,
} from "../../utils/formatters";
import {
  buildGlobeScene,
  buildMatrixScene,
  getScenePalette,
} from "./sceneBuilders";

export default function Explore3DPanel() {
  const {
    filteredData,
    selectedGenres,
    toggleGenre,
    selectedDecade,
    setSelectedDecade,
    selectedDominantRegion,
    setSelectedDominantRegion,
    theme,
    language,
  } = useFilters();
  const isEn = language === "en";

  const [sceneMode, setSceneMode] = useState("matrix");
  const [autoRotate, setAutoRotate] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [webglError, setWebglError] = useState(null);
  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [resetSeed, setResetSeed] = useState(0);

  const mountRef = useRef(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  const actionsRef = useRef({});
  actionsRef.current = {
    toggleGenre,
    setSelectedDecade,
    selectedDecade,
    selectedDominantRegion,
    setSelectedDominantRegion,
  };

  const matrixData = useMemo(
    () => aggregateGenreDecadeMatrix(filteredData),
    [filteredData]
  );
  const globeData = useMemo(
    () => aggregateRegionalGlobeNodes(filteredData),
    [filteredData]
  );

  const palette = useMemo(() => getScenePalette(theme), [theme]);

  const topCells = useMemo(
    () =>
      [...matrixData.cells]
        .sort((a, b) => b.globalSales - a.globalSales)
        .slice(0, 6),
    [matrixData.cells]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    setHoveredInfo(null);
    setWebglError(null);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setWebglError(
        isEn
          ? "WebGL is unavailable in this browser."
          : "WebGL tidak tersedia di browser ini."
      );
      return undefined;
    }

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(380, container.clientHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.canvasBgHex);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    if (sceneMode === "matrix") {
      camera.position.set(8.8, 7.6, 10.6);
    } else {
      camera.position.set(0, 2.2, 7.4);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;

    if (sceneMode === "matrix") {
      controls.target.set(0, 1.3, 0);
      controls.minDistance = 6.5;
      controls.maxDistance = 24;
      controls.maxPolarAngle = Math.PI / 2.15;
    } else {
      controls.target.set(0, 0, 0);
      controls.minDistance = 4.2;
      controls.maxDistance = 12;
      controls.maxPolarAngle = Math.PI * 0.88;
    }
    controls.update();

    // Three-point warm lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, theme === "light" ? 1.15 : 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, theme === "light" ? 1.3 : 1.55);
    keyLight.position.set(8, 14, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd99b26, 0.7);
    rimLight.position.set(-10, 6, -8);
    scene.add(rimLight);

    const built =
      sceneMode === "matrix"
        ? buildMatrixScene({
            matrixData,
            palette,
            selectedGenres,
            selectedDecade,
          })
        : buildGlobeScene({
            globeData,
            palette,
            selectedDominantRegion,
          });

    scene.add(built.root);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let activeHoverMesh = null;

    const clearHoverEmissive = () => {
      if (activeHoverMesh && activeHoverMesh.material) {
        activeHoverMesh.material.emissiveIntensity =
          activeHoverMesh.userData.baseEmissive ?? 0;
        activeHoverMesh = null;
      }
      renderer.domElement.style.cursor = "grab";
    };

    const getHitMesh = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { hit: null, rect };
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const intersects = raycaster.intersectObjects(built.interactiveMeshes, false);
      return { hit: intersects[0]?.object || null, rect };
    };

    const handlePointerDown = (e) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerMove = (e) => {
      const { hit, rect } = getHitMesh(e.clientX, e.clientY);
      if (hit !== activeHoverMesh) {
        clearHoverEmissive();
        activeHoverMesh = hit;
        if (activeHoverMesh && activeHoverMesh.material) {
          activeHoverMesh.material.emissiveIntensity = 0.55;
        }
      }

      if (!hit) {
        setHoveredInfo(null);
        return;
      }

      renderer.domElement.style.cursor = "pointer";
      const x = Math.min(rect.width - 230, Math.max(12, e.clientX - rect.left + 14));
      const y = Math.min(rect.height - 135, Math.max(12, e.clientY - rect.top - 24));
      setHoveredInfo({
        x,
        y,
        data: hit.userData,
      });
    };

    const handlePointerUp = (e) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 5) return;

      const { hit } = getHitMesh(e.clientX, e.clientY);
      if (!hit) return;

      const { type, cell, node } = hit.userData;
      if (type === "matrixCell" && cell) {
        if (e.shiftKey) {
          actionsRef.current.setSelectedDecade((prev) =>
            prev === cell.decade ? "ALL" : cell.decade
          );
        } else {
          actionsRef.current.toggleGenre(cell.genre);
        }
      } else if (type === "globeRegion" && node) {
        actionsRef.current.setSelectedDominantRegion((prev) =>
          prev === node.key ? "ALL" : node.key
        );
      }
    };

    const handlePointerLeave = () => {
      clearHoverEmissive();
      setHoveredInfo(null);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", handlePointerDown);
    domEl.addEventListener("pointermove", handlePointerMove);
    domEl.addEventListener("pointerup", handlePointerUp);
    domEl.addEventListener("pointerleave", handlePointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(320, Math.floor(entry.contentRect.width));
        const h = Math.max(380, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const startTime = performance.now();
    let frameId = 0;

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / 620);
      const eased = 1 - Math.pow(1 - t, 3);

      if (sceneMode === "matrix" && built.animatedBars) {
        for (const bar of built.animatedBars) {
          const h = Math.max(0.02, bar.userData.targetHeight * eased);
          bar.scale.y = h;
          bar.position.y = h / 2;
        }
        if (autoRotateRef.current) {
          built.root.rotation.y += 0.0018;
        }
      } else if (sceneMode === "globe" && built.animatedBeacons) {
        for (const item of built.animatedBeacons) {
          const h = Math.max(0.02, item.targetHeight * eased);
          item.colMesh.scale.y = h;
          item.colMesh.position.y = h / 2;
          item.crystal.position.y = h + 0.24 + Math.sin(elapsed * 0.003) * 0.05;
          item.crystal.rotation.y += 0.02;
          item.labelSprite.position.y = h + 0.56;
        }
        if (autoRotateRef.current) {
          built.root.rotation.y += 0.0022;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", handlePointerDown);
      domEl.removeEventListener("pointermove", handlePointerMove);
      domEl.removeEventListener("pointerup", handlePointerUp);
      domEl.removeEventListener("pointerleave", handlePointerLeave);
      controls.dispose();
      for (const item of built.disposables) {
        item.dispose?.();
      }
      renderer.dispose();
    };
  }, [
    sceneMode,
    matrixData,
    globeData,
    palette,
    theme,
    selectedGenres,
    selectedDecade,
    selectedDominantRegion,
    resetSeed,
    isEn,
  ]);

  const regionLegends = [
    { key: "NA", label: isEn ? "North America" : "Amerika Utara", color: palette.regionCss.NA },
    { key: "EU", label: isEn ? "Europe" : "Eropa", color: palette.regionCss.EU },
    { key: "JP", label: isEn ? "Japan" : "Jepang", color: palette.regionCss.JP },
    { key: "Other", label: isEn ? "Other" : "Lainnya", color: palette.regionCss.Other },
  ];

  const unitWord = isEn ? "units" : "unit";

  return (
    <section
      aria-label={isEn ? "Interactive 3D data explorer" : "Eksplorasi data 3D interaktif"}
      className="flex-1 flex flex-col gap-3"
    >
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-3 sm:px-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
        <div
          role="tablist"
          aria-label={isEn ? "3D visualization mode" : "Mode visualisasi 3D"}
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sceneMode === "matrix"}
            onClick={() => setSceneMode("matrix")}
            className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-xl font-fell text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              sceneMode === "matrix"
                ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
            }`}
          >
            <Box className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEn ? "3D Matrix: Genre x Decade" : "Matriks 3D: Genre x Dekade"}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sceneMode === "globe"}
            onClick={() => setSceneMode("globe")}
            className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-xl font-fell text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
              sceneMode === "globe"
                ? "bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[var(--accent-gold-ink)]"
                : "bg-[var(--bg-inset)] border-[var(--border-control)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isEn ? "3D Regional Globe" : "Globe Regional 3D"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[var(--text-muted)] mr-1">
            {regionLegends.map((reg) => (
              <span key={reg.key} className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: reg.color }}
                  aria-hidden="true"
                />
                <span>{reg.label}</span>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            className="min-h-[38px] sm:min-h-[32px] px-2.5 py-1 rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)] font-fell text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            {autoRotate ? (
              <Pause className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            )}
            <span>{isEn ? (autoRotate ? "Pause" : "Spin") : autoRotate ? "Jeda" : "Putar"}</span>
          </button>

          <button
            type="button"
            onClick={() => setResetSeed((n) => n + 1)}
            className="min-h-[38px] sm:min-h-[32px] px-2.5 py-1 rounded-lg border border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--accent-gold)] font-fell text-xs inline-flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--accent-gold-text)]" aria-hidden="true" />
            <span>{isEn ? "Reset Camera" : "Reset Kamera"}</span>
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[420px] sm:min-h-[500px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
        {webglError ? (
          <div className="h-full min-h-[420px] flex items-center justify-center p-6 text-center text-sm text-[var(--text-muted)]">
            {webglError}
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full min-h-[420px] sm:min-h-[500px]" />
        )}

        <div className="pointer-events-none absolute top-3 left-3 z-10 bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-[11px] text-[var(--text-muted)] max-w-xs backdrop-blur-xs">
          <p className="font-fell font-semibold text-[var(--text-primary)]">
            {sceneMode === "matrix"
              ? isEn
                ? "Genre x Decade Volume Matrix"
                : "Matriks Volume Genre x Dekade"
              : isEn
              ? "Global Retail Sales Constellation"
              : "Peta Globe Penjualan Regional"}
          </p>
          <p className="mt-0.5">
            {sceneMode === "matrix"
              ? isEn
                ? "Drag to orbit, scroll to zoom. Click pillar to filter Genre (Shift+Click for Decade)."
                : "Seret untuk memutar, scroll untuk zoom. Klik pilar untuk filter Genre (Shift+Klik untuk Dekade)."
              : isEn
              ? "Drag to orbit, scroll to zoom. Click any regional beacon to cross-filter."
              : "Seret untuk memutar, scroll untuk zoom. Klik pilar wilayah untuk cross-filter."}
          </p>
        </div>

        {hoveredInfo && (
          <div
            style={{ left: hoveredInfo.x, top: hoveredInfo.y }}
            className="pointer-events-none absolute z-20 bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/55 rounded-xl shadow-2xl px-3 py-2 text-xs text-[var(--text-primary)] w-[220px]"
          >
            {hoveredInfo.data.type === "matrixCell" ? (
              <>
                <p className="font-fell font-semibold border-b border-[var(--border-subtle)] pb-1 mb-1">
                  {hoveredInfo.data.cell.genre} ({hoveredInfo.data.cell.decade})
                </p>
                <div className="space-y-0.5 font-fira text-[11px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Global</span>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {formatMillions(hoveredInfo.data.cell.globalSales)} {unitWord}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      {isEn ? "Dominant" : "Dominan"}
                    </span>
                    <span>{hoveredInfo.data.cell.dominantRegion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      {isEn ? "Releases" : "Rilis"}
                    </span>
                    <span>{formatInteger(hoveredInfo.data.cell.count)} game</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="font-fell font-semibold border-b border-[var(--border-subtle)] pb-1 mb-1">
                  {isEn ? hoveredInfo.data.node.labelEn : hoveredInfo.data.node.labelId} (
                  {hoveredInfo.data.node.key})
                </p>
                <div className="space-y-0.5 font-fira text-[11px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      {isEn ? "Sales" : "Penjualan"}
                    </span>
                    <span className="font-semibold text-[var(--accent-gold-text)]">
                      {formatMillions(hoveredInfo.data.node.sales)} {unitWord}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      {isEn ? "Share" : "Pangsa"}
                    </span>
                    <span>{formatPercent(hoveredInfo.data.node.share)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      {isEn ? "Top Genre" : "Genre Terkuat"}
                    </span>
                    <span className="font-fell">{hoveredInfo.data.node.topGenre}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Keyboard-accessible summary cards synchronized with the 3D viewport */}
      {sceneMode === "matrix" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {topCells.map((cell) => {
            const active =
              selectedGenres.includes(cell.genre) || selectedDecade === cell.decade;
            return (
              <button
                key={`${cell.genre}-${cell.decade}`}
                type="button"
                onClick={() => toggleGenre(cell.genre)}
                aria-pressed={selectedGenres.includes(cell.genre)}
                className={`px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? "bg-[var(--bg-elevated)] border-[var(--accent-gold)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <span className="font-fell font-semibold truncate">{cell.genre}</span>
                  <span className="font-fira text-[var(--text-muted)] shrink-0">
                    {cell.decade}
                  </span>
                </div>
                <p className="mt-0.5 font-fira text-xs font-semibold text-[var(--accent-gold-text)] tabular-nums">
                  {formatMillions(cell.globalSales)}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {globeData.nodes.map((node) => {
            const active = selectedDominantRegion === node.key;
            return (
              <button
                key={node.key}
                type="button"
                onClick={() =>
                  setSelectedDominantRegion((prev) => (prev === node.key ? "ALL" : node.key))
                }
                aria-pressed={active}
                className={`px-3 py-2 rounded-xl border text-left transition-colors ${
                  active
                    ? "bg-[var(--bg-elevated)] border-[var(--accent-gold)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-fell font-semibold truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: palette.regionCss[node.key] }}
                      aria-hidden="true"
                    />
                    <span>{isEn ? node.labelEn : node.labelId}</span>
                  </span>
                  <span className="font-fira text-[var(--text-muted)]">
                    {formatPercent(node.share)}
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2 text-[11px] font-fira tabular-nums">
                  <span className="font-semibold text-[var(--accent-gold-text)]">
                    {formatMillions(node.sales)}
                  </span>
                  <span className="font-fell text-[var(--text-muted)] truncate">
                    Top: {node.topGenre}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
