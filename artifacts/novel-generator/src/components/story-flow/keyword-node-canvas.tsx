import { useMemo, useRef, useState, type PointerEvent } from "react";

export type KeywordNode = {
  id: string;
  label: string;
  x: number;
  y: number;
};

type KeywordNodeCanvasProps = {
  nodes: KeywordNode[];
  onChange: (nodes: KeywordNode[]) => void;
};

const WIDTH = 760;
const HEIGHT = 360;
const NODE_SIZE = 56;
const PADDING = 24;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function KeywordNodeCanvas({
  nodes,
  onChange,
}: KeywordNodeCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const orderedNodes = useMemo(
    () => [...nodes].sort((a, b) => a.x - b.x),
    [nodes],
  );

  const updateNode = (id: string, patch: Partial<KeywordNode>) => {
    onChange(
      nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    );
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingId(nodeId);
  };

  const handlePointerMove = (
    event: PointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    if (draggingId !== nodeId || !containerRef.current) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const nextX = clamp(
      event.clientX - rect.left - NODE_SIZE / 2,
      PADDING,
      rect.width - NODE_SIZE - PADDING,
    );
    const nextY = clamp(
      event.clientY - rect.top - NODE_SIZE / 2,
      PADDING,
      rect.height - NODE_SIZE - PADDING,
    );

    updateNode(nodeId, { x: nextX, y: nextY });
  };

  const handlePointerUp = (
    event: PointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    if (draggingId !== nodeId) {
      return;
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    setDraggingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>Drag upward for stronger emphasis, downward for softer weight.</span>
        <span>Left to right still controls the order in which ideas enter.</span>
      </div>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-[1.6rem] border border-[rgba(109,72,38,0.28)] bg-[rgba(96,59,28,0.92)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
        style={{
          aspectRatio: `${WIDTH} / ${HEIGHT}`,
          backgroundImage:
            "linear-gradient(rgba(255,248,236,0.08), rgba(35,20,12,0.18)), url(" +
            `${import.meta.env.BASE_URL}images/ink-wash.png` +
            ")",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-x-6 top-14 h-px bg-[rgba(255,243,225,0.4)]" />
        <div className="absolute inset-x-6 bottom-14 h-px bg-[rgba(255,243,225,0.28)]" />
        <div className="absolute inset-y-6 left-[18%] w-px bg-[rgba(255,243,225,0.12)]" />
        <div className="absolute inset-y-6 right-[18%] w-px bg-[rgba(255,243,225,0.12)]" />

        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          {orderedNodes.slice(0, -1).map((node, index) => {
            const next = orderedNodes[index + 1];
            return (
              <line
                key={`${node.id}-${next.id}`}
                x1={node.x + NODE_SIZE / 2}
                y1={node.y + NODE_SIZE / 2}
                x2={next.x + NODE_SIZE / 2}
                y2={next.y + NODE_SIZE / 2}
                stroke="rgba(255,241,224,0.88)"
                strokeWidth="1.75"
                strokeDasharray="5 7"
              />
            );
          })}
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute flex flex-col items-center gap-2"
            style={{ left: node.x, top: node.y, width: NODE_SIZE + 60 }}
          >
            <button
              type="button"
              onPointerDown={(event) => handlePointerDown(event, node.id)}
              onPointerMove={(event) => handlePointerMove(event, node.id)}
              onPointerUp={(event) => handlePointerUp(event, node.id)}
              onPointerCancel={(event) => handlePointerUp(event, node.id)}
              className="h-14 w-14 shrink-0 touch-none rounded-full border border-[rgba(255,255,255,0.55)] bg-[linear-gradient(180deg,rgba(255,252,247,0.98),rgba(242,224,199,0.94))] shadow-[0_10px_22px_rgba(32,16,8,0.2)] transition-transform hover:scale-105"
              title="Drag node"
            />
            <input
              value={node.label}
              onChange={(event) =>
                updateNode(node.id, { label: event.target.value })
              }
              className="w-28 rounded-full border border-[rgba(255,255,255,0.45)] bg-[rgba(255,249,242,0.92)] px-3 py-1.5 text-center text-sm text-[#2e1d12] outline-none backdrop-blur-sm"
              placeholder="Keyword"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
