import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { KeywordNode } from "./keyword-node-canvas";

type KeywordNodesStepProps = {
  nodes: KeywordNode[];
  isPending: boolean;
  errorMessage?: string;
  resultText?: string;
  onNodesChange: (nodes: KeywordNode[]) => void;
  onBack: () => void;
  onGenerate: () => void;
};

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;
const BACKGROUND_COLOR = "#FAF9F5";

const TITLE = {
  x: 60,
  y: 160,
  fontSize: 64,
  lineHeight: 70,
  color: "#464E41",
  letterSpacing: -2,
} as const;

const SUBTITLE = {
  x: 835,
  y: 197,
  fontSize: 24,
  lineHeight: 33,
  color: "#464E41",
} as const;

const GUIDE = {
  left: 60,
  right: 1860,
  topY: 255,
  bottomY: 575,
  stroke: "rgba(70, 78, 65, 0.3)",
  dashArray: "5 5",
  strokeWidth: 5,
} as const;

const STAR = {
  size: 80,
  inputWidth: 88,
  inputHeight: 24,
  inputOffsetY: 10,
  clampLeft: 60,
  clampRight: 1860,
  clampTop: 255,
  clampBottom: 575,
} as const;

const CONFIRM = {
  x: 880,
  y: 620,
  width: 160,
  height: 80,
  radius: 40,
  bg: "#464E41",
  color: "#FAF9F5",
} as const;

const BACK = {
  x: 60,
  y: 55,
  width: 160,
  height: 80,
  radius: 40,
  border: "#464E41",
  color: "#464E41",
} as const;

const RESULT = {
  x: 90,
  y: 755,
  width: 1740,
  height: 280,
  color: "#464E41",
} as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function ArrowLeft() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M14.5 4.5L7 12L14.5 19.5"
        stroke="#464E41"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <path
        d="M40 7C42.4 7 44.2 8.3 45.4 10.9L52.3 25.5L68.2 27.7C71 28.1 72.8 29.4 73.4 31.7C74 34 73.1 36 70.8 37.9L59.2 47.7L62.2 63.1C62.7 65.8 61.9 67.9 59.9 69.3C57.9 70.7 55.7 70.8 53.4 69.5L40 62L26.6 69.5C24.3 70.8 22.1 70.7 20.1 69.3C18.1 67.9 17.3 65.8 17.8 63.1L20.8 47.7L9.2 37.9C6.9 36 6 34 6.6 31.7C7.2 29.4 9 28.1 11.8 27.7L27.7 25.5L34.6 10.9C35.8 8.3 37.6 7 40 7Z"
        fill="#FAF9F5"
        stroke="#464E41"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M40 19C41.1 19 42 19.6 42.5 20.8L46.9 30.5L57.5 31.9C58.8 32 59.7 32.7 60.1 33.8C60.5 35 60.1 36 59 36.9L51.2 43.5L53.2 53.8C53.5 55.1 53.1 56.2 52.2 56.8C51.3 57.5 50.2 57.5 49.1 56.9L40 51.8L30.9 56.9C29.8 57.5 28.7 57.5 27.8 56.8C26.9 56.2 26.5 55.1 26.8 53.8L28.8 43.5L21 36.9C19.9 36 19.5 35 19.9 33.8C20.3 32.7 21.2 32 22.5 31.9L33.1 30.5L37.5 20.8C38 19.6 38.9 19 40 19Z"
        fill="#000000"
        stroke="#000000"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KeywordNodesStep({
  nodes,
  isPending,
  errorMessage,
  resultText,
  onNodesChange,
  onBack,
  onGenerate,
}: KeywordNodesStepProps) {
  const [viewport, setViewport] = useState({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const scale = Math.max(
    viewport.width / CANVAS_WIDTH,
    viewport.height / CANVAS_HEIGHT,
  );
  const scaledWidth = CANVAS_WIDTH * scale;
  const scaledHeight = CANVAS_HEIGHT * scale;
  const offsetX = (viewport.width - scaledWidth) / 2;
  const offsetY = (viewport.height - scaledHeight) / 2;

  const updateNode = (id: string, patch: Partial<KeywordNode>) => {
    onNodesChange(
      nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    );
  };

  const handlePointerDown = (
    event: ReactPointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingId(nodeId);
  };

  const handlePointerMove = (
    event: ReactPointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    if (draggingId !== nodeId || !stageRef.current) {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const nextX = clamp(
      (event.clientX - rect.left) / scale - STAR.size / 2,
      STAR.clampLeft,
      STAR.clampRight - STAR.size,
    );
    const nextY = clamp(
      (event.clientY - rect.top) / scale - STAR.size / 2,
      STAR.clampTop,
      STAR.clampBottom - STAR.size,
    );

    updateNode(nodeId, { x: nextX, y: nextY });
  };

  const handlePointerUp = (
    event: ReactPointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    if (draggingId !== nodeId) {
      return;
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    setDraggingId(null);
  };

  const orderedNodes = [...nodes]
    .filter((node) => node.label.trim())
    .sort((a, b) => a.x - b.x);

  return (
    <section
      style={{
        position: "fixed",
        left: "0px",
        top: "0px",
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        backgroundColor: BACKGROUND_COLOR,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: `${offsetX}px`,
          top: `${offsetY}px`,
          width: `${CANVAS_WIDTH}px`,
          height: `${CANVAS_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <div
          ref={stageRef}
          style={{
            position: "relative",
            width: `${CANVAS_WIDTH}px`,
            height: `${CANVAS_HEIGHT}px`,
            backgroundColor: BACKGROUND_COLOR,
            overflow: "hidden",
          }}
        >
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to step two"
            style={{
              position: "absolute",
              left: `${BACK.x}px`,
              top: `${BACK.y}px`,
              width: `${BACK.width}px`,
              height: `${BACK.height}px`,
              borderRadius: `${BACK.radius}px`,
              border: `1px solid ${BACK.border}`,
              backgroundColor: BACKGROUND_COLOR,
              margin: "0px",
              padding: "0px",
              cursor: "pointer",
            }}
          >
            <span style={{ position: "absolute", left: "68px", top: "28px" }}>
              <ArrowLeft />
            </span>
          </button>

          <h1
            style={{
              position: "absolute",
              left: `${TITLE.x}px`,
              top: `${TITLE.y}px`,
              margin: "0px",
              color: TITLE.color,
              fontFamily: '"Futura Md BT", Futura, "Trebuchet MS", sans-serif',
              fontSize: `${TITLE.fontSize}px`,
              lineHeight: `${TITLE.lineHeight}px`,
              letterSpacing: `${TITLE.letterSpacing}px`,
              fontWeight: 500,
            }}
          >
            WEIGH YOUR KEYWORDS
          </h1>

          <p
            style={{
              position: "absolute",
              left: `${SUBTITLE.x}px`,
              top: `${SUBTITLE.y}px`,
              margin: "0px",
              color: SUBTITLE.color,
              fontFamily:
                '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
              fontSize: `${SUBTITLE.fontSize}px`,
              lineHeight: `${SUBTITLE.lineHeight}px`,
              fontWeight: 400,
            }}
          >
            拖拽关键词调节文字权重
          </p>

          <div
            style={{
              position: "absolute",
              left: `${GUIDE.left}px`,
              top: `${GUIDE.topY}px`,
              width: `${GUIDE.right - GUIDE.left}px`,
              borderTop: `${GUIDE.strokeWidth}px dashed ${GUIDE.stroke}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: `${GUIDE.left}px`,
              top: `${GUIDE.bottomY}px`,
              width: `${GUIDE.right - GUIDE.left}px`,
              borderTop: `${GUIDE.strokeWidth}px dashed ${GUIDE.stroke}`,
            }}
          />

          <svg
            style={{
              position: "absolute",
              left: "0px",
              top: "0px",
              width: `${CANVAS_WIDTH}px`,
              height: `${CANVAS_HEIGHT}px`,
              pointerEvents: "none",
            }}
          >
            {orderedNodes.slice(0, -1).map((node, index) => {
              const next = orderedNodes[index + 1];
              return (
                <line
                  key={`${node.id}-${next.id}`}
                  x1={node.x + STAR.size / 2}
                  y1={node.y + STAR.size / 2}
                  x2={next.x + STAR.size / 2}
                  y2={next.y + STAR.size / 2}
                  stroke="#464E41"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              );
            })}
          </svg>

          {nodes.map((node) => (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${STAR.size}px`,
                height: `${STAR.size + STAR.inputOffsetY + STAR.inputHeight}px`,
              }}
            >
              <button
                type="button"
                onPointerDown={(event) => handlePointerDown(event, node.id)}
                onPointerMove={(event) => handlePointerMove(event, node.id)}
                onPointerUp={(event) => handlePointerUp(event, node.id)}
                onPointerCancel={(event) => handlePointerUp(event, node.id)}
                title="拖拽关键词"
                style={{
                  position: "absolute",
                  left: "0px",
                  top: "0px",
                  width: `${STAR.size}px`,
                  height: `${STAR.size}px`,
                  margin: "0px",
                  padding: "0px",
                  border: "0px",
                  backgroundColor: "transparent",
                  cursor: "grab",
                  touchAction: "none",
                }}
              >
                <StarIcon />
              </button>

              <input
                value={node.label}
                onChange={(event) =>
                  updateNode(node.id, { label: event.target.value.slice(0, 12) })
                }
                placeholder="关键词"
                style={{
                  position: "absolute",
                  left: `${(STAR.size - STAR.inputWidth) / 2}px`,
                  top: `${STAR.size + STAR.inputOffsetY}px`,
                  width: `${STAR.inputWidth}px`,
                  height: `${STAR.inputHeight}px`,
                  border: "0px",
                  borderBottom: "1px solid rgba(70, 78, 65, 0.35)",
                  backgroundColor: "transparent",
                  padding: "0px",
                  margin: "0px",
                  color: "#A8A8A0",
                  fontFamily:
                    '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
                  fontSize: "12px",
                  lineHeight: "24px",
                  textAlign: "center",
                  outline: "none",
                }}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={onGenerate}
            disabled={!nodes.some((node) => node.label.trim()) || isPending}
            style={{
              position: "absolute",
              left: `${CONFIRM.x}px`,
              top: `${CONFIRM.y}px`,
              width: `${CONFIRM.width}px`,
              height: `${CONFIRM.height}px`,
              borderRadius: `${CONFIRM.radius}px`,
              border: "0px",
              backgroundColor: CONFIRM.bg,
              margin: "0px",
              padding: "0px",
              cursor:
                !nodes.some((node) => node.label.trim()) || isPending
                  ? "not-allowed"
                  : "pointer",
              opacity:
                !nodes.some((node) => node.label.trim()) || isPending ? 0.45 : 1,
              color: CONFIRM.color,
              fontFamily:
                '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
              fontSize: "24px",
              lineHeight: "33px",
              fontWeight: 500,
            }}
          >
            {isPending ? "生成中" : "确定"}
          </button>

          <div
            style={{
              position: "absolute",
              left: `${RESULT.x}px`,
              top: `${RESULT.y}px`,
              width: `${RESULT.width}px`,
              height: `${RESULT.height}px`,
              overflow: "hidden",
              color: RESULT.color,
              fontFamily:
                '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
              fontSize: "18px",
              lineHeight: "28px",
              whiteSpace: "pre-wrap",
            }}
          >
            {errorMessage ? errorMessage : resultText}
          </div>
        </div>
      </div>
    </section>
  );
}
