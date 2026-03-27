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
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>向上拖动代表更关键，向下拖动代表更边缘。</span>
        <span>从左到右大致代表进入文本的先后顺序。</span>
      </div>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl border border-border bg-[rgba(112,72,12,0.86)]"
        style={{
          aspectRatio: `${WIDTH} / ${HEIGHT}`,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06), rgba(255,255,255,0.03)), url(" +
            `${import.meta.env.BASE_URL}images/ink-wash.png` +
            ")",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-x-6 top-14 h-[3px] bg-sky-400/90" />
        <div className="absolute inset-x-6 bottom-14 h-[3px] bg-sky-400/90" />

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
                stroke="rgba(255,255,255,0.95)"
                strokeWidth="2"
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
              className="h-14 w-14 shrink-0 touch-none rounded-full border border-black/5 bg-white shadow-md"
              title="拖动节点"
            />
            <input
              value={node.label}
              onChange={(event) =>
                updateNode(node.id, { label: event.target.value })
              }
              className="w-24 rounded-md border border-white/50 bg-white/90 px-2 py-1 text-center text-sm text-black outline-none"
              placeholder="关键词"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
