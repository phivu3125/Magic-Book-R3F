import { useRef, useEffect, useState } from "react";
import type { SequenceDebugData } from "@/scene/controllers/useBookSequence";

interface DebugOverlayProps {
  getDebugData: () => SequenceDebugData;
  /** AnimationAction state from Three.js */
  getActionData?: () => ActionDebugData | null;
}

export interface ActionDebugData {
  time: number;
  duration: number;
  timeScale: number;
  paused: boolean;
  isRunning: boolean;
  weight: number;
}

const LAYERS = ["beam", "panel", "glyphs", "particles"] as const;

const PHASE_COLORS: Record<string, string> = {
  idle: "#666",
  opening: "#f59e0b",
  open: "#22c55e",
  beam: "#3b82f6",
  panel: "#8b5cf6",
  glyphs: "#ec4899",
  particles: "#06b6d4",
  complete: "#22c55e",
  closing: "#ef4444",
};

function bar(value: number, max: number, width: number = 120): string {
  const pct = Math.min(Math.max(value / max, 0), 1);
  const filled = Math.round(pct * width);
  return `${"█".repeat(filled)}${"░".repeat(width - filled)}`;
}

export function DebugOverlay({ getDebugData, getActionData }: DebugOverlayProps) {
  const [data, setData] = useState<SequenceDebugData | null>(null);
  const [actionData, setActionData] = useState<ActionDebugData | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    function tick() {
      setData(getDebugData());
      if (getActionData) {
        setActionData(getActionData());
      }
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [getDebugData, getActionData]);

  if (!data) return null;

  const phaseColor = PHASE_COLORS[data.phase] ?? "#fff";

  return (
    <div
      style={{
        position: "fixed",
        top: 10,
        left: 10,
        zIndex: 9999,
        background: "rgba(0,0,0,0.85)",
        color: "#e0e0e0",
        fontFamily: "'Cascadia Code', 'Fira Code', 'JetBrains Mono', monospace",
        fontSize: 11,
        padding: "10px 14px",
        borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.1)",
        minWidth: 320,
        pointerEvents: "none",
        userSelect: "none",
        lineHeight: 1.6,
      }}
    >
      {/* Header */}
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6, color: "#fff" }}>
        🎬 Sequence Debug
      </div>

      {/* Phase */}
      <div>
        Phase:{" "}
        <span style={{ color: phaseColor, fontWeight: 700 }}>{data.phase.toUpperCase()}</span>
      </div>

      {/* Timers */}
      <div style={{ marginTop: 4 }}>
        <div style={{ color: "#999", fontSize: 10, marginBottom: 2 }}>TIMERS</div>
        <div>
          phaseTimer: <span style={{ color: "#f59e0b" }}>{data.phaseTimer.toFixed(2)}s</span>
        </div>
        <div>
          closingTimer: <span style={{ color: "#ef4444" }}>{data.closingTimer.toFixed(2)}s</span>
        </div>
      </div>

      {/* Timeline bars */}
      <div style={{ marginTop: 8 }}>
        <div style={{ color: "#999", fontSize: 10, marginBottom: 2 }}>TIMELINE</div>

        {/* Opening progress */}
        <div>
          <span style={{ display: "inline-block", width: 90 }}>Opening:</span>
          <span style={{ color: "#f59e0b", fontSize: 10 }}>
            {bar(
              data.phase === "opening"
                ? data.phaseTimer
                : data.phase === "idle"
                  ? 0
                  : data.openDuration,
              data.openDuration,
              20,
            )}
          </span>
          <span style={{ color: "#888", marginLeft: 4 }}>
            {(data.phase === "opening"
              ? data.phaseTimer
              : data.phase === "idle"
                ? 0
                : data.openDuration
            ).toFixed(1)}
            /{data.openDuration}s
          </span>
        </div>

        {/* Closing progress */}
        {data.phase === "closing" && (
          <>
            <div>
              <span style={{ display: "inline-block", width: 90 }}>VFX Fadeout:</span>
              <span style={{ color: "#ef4444", fontSize: 10 }}>
                {bar(data.closingTimer, data.vfxFadeoutDuration, 20)}
              </span>
              <span style={{ color: "#888", marginLeft: 4 }}>
                {Math.min(data.closingTimer, data.vfxFadeoutDuration).toFixed(2)}/
                {data.vfxFadeoutDuration}s
              </span>
            </div>
            <div>
              <span style={{ display: "inline-block", width: 90 }}>Book Close:</span>
              <span style={{ color: "#ef4444", fontSize: 10 }}>
                {bar(
                  Math.max(0, data.closingTimer - data.vfxFadeoutDuration),
                  data.openDuration,
                  20,
                )}
              </span>
              <span style={{ color: "#888", marginLeft: 4 }}>
                {Math.max(0, data.closingTimer - data.vfxFadeoutDuration).toFixed(2)}/
                {data.openDuration}s
              </span>
            </div>
          </>
        )}
      </div>

      {/* Layers */}
      <div style={{ marginTop: 8 }}>
        <div style={{ color: "#999", fontSize: 10, marginBottom: 2 }}>VFX LAYERS</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "70px 28px 50px 1fr",
            gap: "1px 6px",
            alignItems: "center",
          }}
        >
          <span style={{ color: "#777", fontSize: 10 }}>Layer</span>
          <span style={{ color: "#777", fontSize: 10 }}>Vis</span>
          <span style={{ color: "#777", fontSize: 10 }}>Opacity</span>
          <span style={{ color: "#777", fontSize: 10 }}>Timer</span>

          {LAYERS.map((layer) => {
            const vis = data.layerVisible[layer];
            const opa = data.layerOpacity[layer] ?? 0;
            const timer = data.layerTimers[layer] ?? 0;
            const layerColor = PHASE_COLORS[layer] ?? "#fff";

            return [
              <span key={`${layer}-name`} style={{ color: layerColor }}>
                {layer}
              </span>,
              <span
                key={`${layer}-vis`}
                style={{ color: vis ? "#22c55e" : "#ef4444", fontWeight: 700 }}
              >
                {vis ? "✓" : "✗"}
              </span>,
              <span key={`${layer}-opa`} style={{ color: "#fff" }}>
                {(opa * 100).toFixed(0)}%
              </span>,
              <span key={`${layer}-timer`} style={{ color: "#888" }}>
                {timer.toFixed(2)}s
                <span style={{ color: layerColor, fontSize: 10, marginLeft: 2 }}>
                  {bar(opa, 1, 8)}
                </span>
              </span>,
            ];
          })}
        </div>
      </div>

      {/* Animation Action */}
      {actionData && (
        <div style={{ marginTop: 8 }}>
          <div style={{ color: "#999", fontSize: 10, marginBottom: 2 }}>ANIMATION ACTION</div>
          <div>
            time:{" "}
            <span style={{ color: "#3b82f6" }}>
              {actionData.time.toFixed(2)}/{actionData.duration.toFixed(2)}s
            </span>
            <span style={{ color: "#3b82f6", fontSize: 10, marginLeft: 4 }}>
              {bar(actionData.time, actionData.duration, 16)}
            </span>
          </div>
          <div>
            timeScale:{" "}
            <span style={{ color: actionData.timeScale >= 0 ? "#22c55e" : "#ef4444" }}>
              {actionData.timeScale > 0 ? "▶ " : actionData.timeScale < 0 ? "◀ " : "⏸ "}
              {actionData.timeScale}
            </span>
            {" | "}
            paused:{" "}
            <span style={{ color: actionData.paused ? "#ef4444" : "#22c55e" }}>
              {String(actionData.paused)}
            </span>
            {" | "}
            running:{" "}
            <span style={{ color: actionData.isRunning ? "#22c55e" : "#666" }}>
              {String(actionData.isRunning)}
            </span>
          </div>
        </div>
      )}

      {/* Click hint */}
      <div
        style={{
          marginTop: 8,
          color: "#555",
          fontSize: 10,
          borderTop: "1px solid #333",
          paddingTop: 4,
        }}
      >
        {data.phase === "idle" && "👆 Click book to OPEN"}
        {data.phase === "opening" && "⏳ Opening animation..."}
        {["beam", "panel", "glyphs", "particles"].includes(data.phase) && "⏳ VFX revealing..."}
        {data.phase === "complete" && "👆 Click book to CLOSE"}
        {data.phase === "closing" && "⏳ Closing..."}
      </div>
    </div>
  );
}
