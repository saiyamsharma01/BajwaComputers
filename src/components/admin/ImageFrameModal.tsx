"use client";

import {
  Check,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeAutoFit,
  type FramePreset,
} from "@/lib/media/frame-presets";

type BgOption = "auto" | "#ffffff" | "#f4f6f9" | "#06182a";

function sampleCornerColor(img: HTMLImageElement): string {
  try {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext("2d");
    if (!ctx) return "#ffffff";
    ctx.drawImage(img, 0, 0, 16, 16);
    const pts = [
      [0, 0],
      [15, 0],
      [0, 15],
      [15, 15],
    ];
    let r = 0,
      g = 0,
      b = 0;
    for (const [x, y] of pts) {
      const d = ctx.getImageData(x, y, 1, 1).data;
      r += d[0];
      g += d[1];
      b += d[2];
    }
    r = Math.round(r / pts.length);
    g = Math.round(g / pts.length);
    b = Math.round(b / pts.length);
    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    return "#ffffff";
  }
}

export function ImageFrameModal({
  sourceFile,
  sourceUrl,
  preset,
  title,
  onCancel,
  onConfirm,
}: {
  sourceFile?: File | null;
  sourceUrl?: string | null;
  preset: FramePreset;
  title?: string;
  onCancel: () => void;
  onConfirm: (file: File) => Promise<void> | void;
}) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fitMode, setFitMode] = useState<"cover" | "contain">(
    preset.defaultFit === "contain" ? "contain" : "cover"
  );
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [bgChoice, setBgChoice] = useState<BgOption>(
    preset.defaultBg === "#06182a"
      ? "#06182a"
      : preset.defaultBg === "#f4f6f9"
      ? "#f4f6f9"
      : "auto"
  );
  const [autoColor, setAutoColor] = useState("#ffffff");
  const [exporting, setExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const activeBg = bgChoice === "auto" ? autoColor : bgChoice;

  // Build safe preview URL from File or existing URL
  useEffect(() => {
    setLoadError(null);
    setImgEl(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    if (sourceFile) {
      const url = URL.createObjectURL(sourceFile);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    if (sourceUrl) {
      setObjectUrl(sourceUrl);
    }
    return undefined;
  }, [sourceFile, sourceUrl]);

  // Load Image into memory for preview + Canvas rendering
  useEffect(() => {
    if (!objectUrl) return;
    let cancelled = false;
    const img = new window.Image();
    // Allow CORS export for Supabase public-media URLs
    if (!objectUrl.startsWith("blob:") && !objectUrl.startsWith("/")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (cancelled) return;
      const sampled = sampleCornerColor(img);
      setAutoColor(sampled);
      if (preset.defaultFit === "auto") {
        setFitMode(
          computeAutoFit(
            img.naturalWidth,
            img.naturalHeight,
            preset.width,
            preset.height
          )
        );
      } else {
        setFitMode(preset.defaultFit);
      }
      setImgEl(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      setLoadError(
        "Could not open this image inside the frame editor. Please upload the image file from your device."
      );
    };
    img.src = objectUrl;
    return () => {
      cancelled = true;
    };
  }, [objectUrl, preset]);

  const drawFrame = useCallback(
    (
      canvas: HTMLCanvasElement,
      img: HTMLImageElement,
      w: number,
      h: number
    ) => {
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = activeBg;
      ctx.fillRect(0, 0, w, h);

      const scaleBase =
        fitMode === "cover"
          ? Math.max(w / img.naturalWidth, h / img.naturalHeight)
          : Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const scale = scaleBase * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;

      const cx = (w - drawW) / 2 + offset.x * w;
      const cy = (h - drawH) / 2 + offset.y * h;
      ctx.drawImage(img, cx, cy, drawW, drawH);
    },
    [activeBg, fitMode, zoom, offset]
  );

  // Render live preview canvas
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const previewScale = Math.min(1, 640 / Math.max(preset.width, preset.height));
    const pw = Math.round(preset.width * previewScale);
    const ph = Math.round(preset.height * previewScale);
    drawFrame(canvasRef.current, imgEl, pw, ph);
  }, [imgEl, preset.width, preset.height, drawFrame]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !exporting) onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exporting, onCancel]);

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dx = (e.clientX - dragRef.current.startX) / rect.width;
    const dy = (e.clientY - dragRef.current.startY) / rect.height;
    setOffset({
      x: Math.max(-0.75, Math.min(0.75, dragRef.current.origX + dx)),
      y: Math.max(-0.75, Math.min(0.75, dragRef.current.origY + dy)),
    });
  }

  function onPointerUp() {
    dragRef.current = null;
  }

  function resetFrame() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    if (imgEl && preset.defaultFit === "auto") {
      setFitMode(
        computeAutoFit(
          imgEl.naturalWidth,
          imgEl.naturalHeight,
          preset.width,
          preset.height
        )
      );
    } else if (preset.defaultFit !== "auto") {
      setFitMode(preset.defaultFit);
    }
  }

  async function handleConfirm() {
    if (!imgEl) return;
    setExporting(true);
    setLoadError(null);
    try {
      const out = document.createElement("canvas");
      drawFrame(out, imgEl, preset.width, preset.height);

      const blob = await new Promise<Blob | null>((resolve) => {
        out.toBlob(
          (b) => {
            if (b) resolve(b);
            else out.toBlob((jb) => resolve(jb), "image/jpeg", 0.9);
          },
          "image/webp",
          0.9
        );
      });

      if (!blob) {
        setLoadError("Could not process image. Please try another file.");
        setExporting(false);
        return;
      }

      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const file = new File([blob], `framed-${preset.key}.${ext}`, {
        type: blob.type || "image/webp",
      });
      await onConfirm(file);
    } catch {
      setLoadError(
        "This external image blocks framing. Please download and upload the file directly."
      );
      setExporting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Adjust image inside frame"
    >
      <div
        className="fixed inset-0 bg-slate-950/75"
        onClick={() => !exporting && onCancel()}
        aria-hidden="true"
      />
      <div className="relative flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden border border-rule bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-rule bg-primary px-5 py-3.5 text-white">
          <div className="min-w-0">
            <span className="mono-index text-[10px] uppercase text-amber-300">
              Auto Frame Studio · {preset.label}
            </span>
            <h2 className="font-display truncate text-xl text-white">
              {title || "Adjust Image to Fit Frame"}
            </h2>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={onCancel}
            aria-label="Close frame editor"
            className="grid h-8 w-8 shrink-0 place-items-center text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Frame Stage */}
        <div className="flex-1 overflow-y-auto bg-paper p-5">
          {loadError ? (
            <div className="border border-red-300 bg-red-50 p-4 text-sm text-red-800">
              {loadError}
            </div>
          ) : !imgEl ? (
            <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-cobalt" />
              <span>Preparing frame preview...</span>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="mx-auto flex w-full justify-center">
                <div
                  className="relative w-full overflow-hidden border-2 border-cobalt bg-white shadow-inner"
                  style={{
                    maxWidth: preset.width >= preset.height ? "460px" : "300px",
                    aspectRatio: `${preset.width} / ${preset.height}`,
                  }}
                >
                  <canvas
                    ref={canvasRef}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
                  />
                  {preset.roundGuide && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-amber-400/90 shadow-[0_0_0_999px_rgba(6,24,42,0.32)]"
                    />
                  )}
                </div>
              </div>

              <p className="text-center text-xs text-muted">
                Drag image to reposition · Automatically saved at exact{" "}
                <strong className="mono-index text-primary">
                  {preset.width} × {preset.height} px
                </strong>{" "}
                so every frontend card stays equal size.
              </p>

              {/* Controls */}
              <div className="space-y-4 border border-rule bg-white p-4">
                {/* Fit Mode */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="mono-index text-[10px] uppercase text-ink">
                    Framing Mode
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFitMode("cover")}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                        fitMode === "cover"
                          ? "border-primary bg-primary text-white"
                          : "border-rule bg-paper-soft text-ink hover:border-cobalt"
                      }`}
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Fill (Cover)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFitMode("contain")}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                        fitMode === "contain"
                          ? "border-primary bg-primary text-white"
                          : "border-rule bg-paper-soft text-ink hover:border-cobalt"
                      }`}
                    >
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Fit Full (No Crop)</span>
                    </button>
                  </div>
                </div>

                {/* Zoom Slider */}
                <div className="flex items-center gap-3">
                  <ZoomIn className="h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    aria-label="Zoom image"
                    className="h-2 flex-1 cursor-pointer accent-primary"
                  />
                  <span className="mono-index w-12 text-right text-xs text-primary">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={resetFrame}
                    className="inline-flex min-h-[32px] items-center gap-1 border border-rule bg-paper-soft px-2.5 text-[11px] font-semibold text-primary hover:border-cobalt"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Backdrop Swatches for Fit Full mode */}
                {fitMode === "contain" && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 hairline-t">
                    <span className="mono-index text-[10px] uppercase text-ink">
                      Frame Backdrop
                    </span>
                    <div className="flex items-center gap-2">
                      {(
                        [
                          ["auto", "Auto Match", autoColor],
                          ["#ffffff", "White", "#ffffff"],
                          ["#f4f6f9", "Soft", "#f4f6f9"],
                          ["#06182a", "Navy", "#06182a"],
                        ] as [BgOption, string, string][]
                      ).map(([val, label, swatch]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setBgChoice(val)}
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium ${
                            bgChoice === val
                              ? "border-primary bg-primary text-white"
                              : "border-rule bg-white text-ink hover:border-cobalt"
                          }`}
                        >
                          <span
                            className="h-3 w-3 border border-slate-300"
                            style={{ backgroundColor: swatch }}
                          />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-rule bg-paper-soft px-5 py-3.5">
          <span className="mono-index text-[10px] uppercase text-muted">
            WebP · High Clarity · Equal Size
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={onCancel}
              className="min-h-[40px] border border-rule bg-white px-4 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-paper disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!imgEl || exporting}
              onClick={handleConfirm}
              className="tap-press inline-flex min-h-[40px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{exporting ? "Uploading..." : "Apply & Upload"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
