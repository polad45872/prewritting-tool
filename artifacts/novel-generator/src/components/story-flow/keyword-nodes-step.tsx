import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { KeywordNode } from "./keyword-node-canvas";

type KeywordNodesStepProps = {
  nodes: KeywordNode[];
  previousNodes: KeywordNode[] | null;
  isPending: boolean;
  errorMessage?: string;
  resultText?: string;
  previousResultText?: string;
  canRewind: boolean;
  onNodesChange: (nodes: KeywordNode[]) => void;
  onBack: () => void;
  onGenerate: () => void;
  onRewind: () => void;
};

type TextToken =
  | { kind: "break"; text: string }
  | { kind: "segment"; text: string; segmentIndex: number };

type NarrativeMarkers = {
  entryIndex: number | null;
  focusIndex: number | null;
  endingIndex: number | null;
};

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;
const BACKGROUND_COLOR = "#FAF9F5";
const PRIMARY_COLOR = "#464E41";
const PLACEHOLDER_COLOR = "#BEBEBE";
const INVERTED_TEXT_PLACEHOLDER = "rgba(250, 249, 245, 0.62)";

const TITLE = {
  x: 90,
  y: 175,
  fontSize: 64,
  lineHeight: 70,
  color: PRIMARY_COLOR,
  letterSpacing: -2,
} as const;

const SUBTITLE = {
  x: 865,
  y: 212,
  fontSize: 24,
  lineHeight: 33,
  color: PRIMARY_COLOR,
} as const;

const GUIDE = {
  left: 90,
  top: 255,
  width: 1740,
  height: 320,
  radius: 18,
  stroke: "rgba(70, 78, 65, 0.3)",
  dashArray: "5 5",
  strokeWidth: 5,
} as const;

const STAR = {
  width: 72,
  height: 63,
  labelWidth: 156,
  labelHeight: 54,
  labelLeft: -42,
  lineWidth: 60,
  starSize: 30,
  labelTop: -30,
  lineTop: 16,
  starTop: 29,
  clampLeft: GUIDE.left,
  clampRight: GUIDE.left + GUIDE.width,
  clampTop: GUIDE.top + 30,
  clampBottom: GUIDE.top + GUIDE.height,
} as const;

const REWIND = {
  x: GUIDE.left + GUIDE.width - 30,
  y: SUBTITLE.y + SUBTITLE.lineHeight - 30,
  size: 30,
} as const;

const CONFIRM = {
  x: 880,
  y: 620,
  width: 160,
  height: 80,
  radius: 40,
  bg: PRIMARY_COLOR,
  disabledBg: "#B8BAB2",
  color: "#FAF9F5",
} as const;

const BACK = {
  x: 90,
  y: 95,
  width: 107,
  height: 53,
  radius: 26.5,
  border: PRIMARY_COLOR,
} as const;

const RESULT = {
  x: 90,
  y: 755,
  width: 1740,
  height: 190,
  color: PRIMARY_COLOR,
} as const;

const FEEDBACK_HIGHLIGHT_ACTIVE = "rgba(214, 191, 128, 0.24)";
const STRUCTURE_HIGHLIGHT = "rgba(214, 191, 128, 0.2)";
const STRUCTURE_LINE_COLOR = "rgba(214, 191, 128, 0.9)";
const STRUCTURE_TOOLTIP_BG = "rgba(250, 249, 245, 0.96)";

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function normalizeText(value: string) {
  return value.replace(/\s+/g, "").trim();
}

function buildTextTokens(text: string) {
  const rawTokens =
    text.match(/[^\n\u3002\uff01\uff1f!?；;]+[\u3002\uff01\uff1f!?；;]?|\n+/g) ??
    [text];
  const tokens: TextToken[] = [];
  let segmentIndex = 0;

  rawTokens.forEach((token) => {
    if (!token) {
      return;
    }

    if (token.includes("\n") && normalizeText(token) === "") {
      tokens.push({ kind: "break", text: token });
      return;
    }

    tokens.push({
      kind: "segment",
      text: token,
      segmentIndex,
    });
    segmentIndex += 1;
  });

  return tokens;
}

function buildSegments(tokens: TextToken[]) {
  return tokens
    .filter((token): token is Extract<TextToken, { kind: "segment" }> => token.kind === "segment")
    .map((token) => token.text);
}

function buildCharacterSet(value: string) {
  return new Set(normalizeText(value).split(""));
}

function scoreSegmentSimilarity(current: string, previous: string) {
  const currentSet = buildCharacterSet(current);
  const previousSet = buildCharacterSet(previous);

  if (!currentSet.size && !previousSet.size) {
    return 1;
  }

  let overlap = 0;
  currentSet.forEach((char) => {
    if (previousSet.has(char)) {
      overlap += 1;
    }
  });

  return overlap / Math.max(currentSet.size, previousSet.size, 1);
}

function pickChangedSegmentIndexes(
  currentSegments: string[],
  previousSegments: string[],
) {
  if (!currentSegments.length || !previousSegments.length) {
    return [];
  }

  const candidates = currentSegments
    .map((segment, index) => {
      const bestSimilarity = previousSegments.reduce((best, previousSegment) => {
        return Math.max(best, scoreSegmentSimilarity(segment, previousSegment));
      }, 0);

      return {
        index,
        changeScore: 1 - bestSimilarity,
      };
    })
    .filter((candidate) => candidate.changeScore >= 0.34)
    .sort((a, b) => b.changeScore - a.changeScore);

  return candidates.slice(0, 3).map((candidate) => candidate.index);
}

function scoreKeywordRelation(
  segment: string,
  keyword: string,
  keywordIndex: number,
  keywordCount: number,
  segmentIndex: number,
  segmentCount: number,
) {
  const normalizedSegment = normalizeText(segment);
  const normalizedKeyword = normalizeText(keyword);

  if (!normalizedSegment || !normalizedKeyword) {
    return 0;
  }

  let score = 0;

  if (normalizedSegment.includes(normalizedKeyword)) {
    score += 8;
  } else if (normalizedKeyword.length >= 2) {
    for (let i = 0; i < normalizedKeyword.length - 1; i += 1) {
      const piece = normalizedKeyword.slice(i, i + 2);
      if (normalizedSegment.includes(piece)) {
        score += 2.5;
      }
    }
  }

  const keywordPosition =
    keywordCount <= 1 ? 0.5 : keywordIndex / Math.max(keywordCount - 1, 1);
  const segmentPosition =
    segmentCount <= 1 ? 0.5 : segmentIndex / Math.max(segmentCount - 1, 1);
  score += Math.max(0, 2 - Math.abs(keywordPosition - segmentPosition) * 3);

  return score;
}

function buildNarrativeMarkers(
  segments: string[],
  orderedNodes: KeywordNode[],
): NarrativeMarkers {
  if (!segments.length) {
    return {
      entryIndex: null,
      focusIndex: null,
      endingIndex: null,
    };
  }

  const entryIndex = 0;
  const endingIndex = segments.length > 1 ? segments.length - 1 : 0;
  const keywordLabels = orderedNodes
    .map((node) => node.label.trim())
    .filter(Boolean);

  const focusCandidates = segments.map((segment, index) => {
    const normalized = normalizeText(segment);
    const keywordHits = keywordLabels.reduce((sum, keyword) => {
      return sum + (normalized.includes(normalizeText(keyword)) ? 1 : 0);
    }, 0);
    const punctuationWeight = (segment.match(/[，、；：]/g) ?? []).length * 0.8;

    return {
      index,
      score: normalized.length + keywordHits * 12 + punctuationWeight,
    };
  });

  const focusIndex =
    focusCandidates
      .sort((a, b) => b.score - a.score)
      .find((candidate) => {
        if (segments.length === 1) {
          return true;
        }
        if (segments.length === 2) {
          return candidate.index === endingIndex;
        }
        return candidate.index !== entryIndex && candidate.index !== endingIndex;
      })?.index ?? Math.min(1, segments.length - 1);

  return {
    entryIndex,
    focusIndex,
    endingIndex,
  };
}

function ArrowLeft() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M14.5 4.5L7 12L14.5 19.5"
        stroke={PRIMARY_COLOR}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HourglassIcon({ color }: { color: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <path d="M8 3H22" stroke={color} strokeWidth="1" strokeLinecap="round" />
      <path
        d="M10 3V8.2C10 10.2 11.1 12 12.9 13L15 14.2L17.1 13C18.9 12 20 10.2 20 8.2V3"
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 27V21.8C10 19.8 11.1 18 12.9 17L15 15.8L17.1 17C18.9 18 20 19.8 20 21.8V27Z"
        fill={color}
        stroke={color}
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarIcon({
  outerFill,
  outerStroke,
  innerFill,
}: {
  outerFill: string;
  outerStroke: string;
  innerFill: string;
}) {
  return (
    <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
      <path
        d="M40 7C42.4 7 44.2 8.3 45.4 10.9L52.3 25.5L68.2 27.7C71 28.1 72.8 29.4 73.4 31.7C74 34 73.1 36 70.8 37.9L59.2 47.7L62.2 63.1C62.7 65.8 61.9 67.9 59.9 69.3C57.9 70.7 55.7 70.8 53.4 69.5L40 62L26.6 69.5C24.3 70.8 22.1 70.7 20.1 69.3C18.1 67.9 17.3 65.8 17.8 63.1L20.8 47.7L9.2 37.9C6.9 36 6 34 6.6 31.7C7.2 29.4 9 28.1 11.8 27.7L27.7 25.5L34.6 10.9C35.8 8.3 37.6 7 40 7Z"
        fill={outerFill}
        stroke={outerStroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M40 19C41.1 19 42 19.6 42.5 20.8L46.9 30.5L57.5 31.9C58.8 32 59.7 32.7 60.1 33.8C60.5 35 60.1 36 59 36.9L51.2 43.5L53.2 53.8C53.5 55.1 53.1 56.2 52.2 56.8C51.3 57.5 50.2 57.5 49.1 56.9L40 51.8L30.9 56.9C29.8 57.5 28.7 57.5 27.8 56.8C26.9 56.2 26.5 55.1 26.8 53.8L28.8 43.5L21 36.9C19.9 36 19.5 35 19.9 33.8C20.3 32.7 21.2 32 22.5 31.9L33.1 30.5L37.5 20.8C38 19.6 38.9 19 40 19Z"
        fill={innerFill}
        stroke={innerFill}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EndingMarkedText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((char, index) => {
        if (char === "\n") {
          return <br key={`ending-break-${index}`} />;
        }

        if (char === " ") {
          return <span key={`ending-space-${index}`}> </span>;
        }

        return (
          <span
            key={`ending-char-${index}`}
            style={{
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              verticalAlign: "top",
            }}
          >
            <span>{char}</span>
            <span
              style={{
                width: "4px",
                height: "4px",
                marginTop: "1px",
                borderRadius: "999px",
                backgroundColor: "rgba(214, 191, 128, 0.95)",
                flexShrink: 0,
              }}
            />
          </span>
        );
      })}
    </>
  );
}

export function KeywordNodesStep({
  nodes,
  previousNodes,
  isPending,
  errorMessage,
  resultText,
  previousResultText,
  canRewind,
  onNodesChange,
  onBack,
  onGenerate,
  onRewind,
}: KeywordNodesStepProps) {
  const [viewport, setViewport] = useState({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [isRewound, setIsRewound] = useState(false);
  const [hoveredKeywordId, setHoveredKeywordId] = useState<string | null>(null);
  const [hoveredSegmentIndex, setHoveredSegmentIndex] = useState<number | null>(null);
  const [hoveredStructureType, setHoveredStructureType] = useState<
    "entry" | "focus" | "ending" | null
  >(null);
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
  const starLeft = (STAR.width - STAR.starSize) / 2;
  const starCenterOffsetX = starLeft + STAR.starSize / 2;
  const starCenterOffsetY = STAR.starTop + STAR.starSize / 2;
  const activeNodes = isRewound && previousNodes ? previousNodes : nodes;
  const activeResultText =
    isRewound && previousResultText ? previousResultText : resultText;
  const nodeColor = isRewound ? "#FAF9F5" : PRIMARY_COLOR;
  const nodePlaceholderColor = isRewound
    ? INVERTED_TEXT_PLACEHOLDER
    : PLACEHOLDER_COLOR;
  const lineColor = isRewound ? "#FAF9F5" : PRIMARY_COLOR;
  const starInnerColor = isRewound ? "#FAF9F5" : "#000000";
  const confirmDisabled =
    isRewound || !nodes.some((node) => node.label.trim()) || isPending;
  const orderedNodes = [...activeNodes]
    .filter((node) => node.label.trim())
    .sort((a, b) => a.x - b.x);
  const feedback = useMemo(() => {
    const emptyFeedback = {
      tokens: buildTextTokens(activeResultText ?? ""),
      keywordToSegments: new Map<string, number[]>(),
      segmentToKeywords: new Map<number, string[]>(),
    };

    if (
      !activeResultText ||
      !resultText ||
      !previousResultText
    ) {
      return emptyFeedback;
    }

    const comparisonText = isRewound ? resultText : previousResultText;

    if (!comparisonText || normalizeText(activeResultText) === normalizeText(comparisonText)) {
      return emptyFeedback;
    }

    const tokens = buildTextTokens(activeResultText);
    const currentSegments = buildSegments(tokens);
    const previousSegments = buildSegments(buildTextTokens(comparisonText));
    const changedSegmentIndexes = pickChangedSegmentIndexes(
      currentSegments,
      previousSegments,
    );

    const currentKeywords = orderedNodes
      .map((node, index) => ({
        id: node.id,
        label: node.label.trim(),
        index,
      }))
      .filter((node) => node.label);

    const keywordToSegments = new Map<string, number[]>();
    const segmentToKeywords = new Map<number, string[]>();

    currentSegments.forEach((segment, segmentIndex) => {
      const rankedKeywords = currentKeywords
        .map((keyword) => ({
          id: keyword.id,
          score: scoreKeywordRelation(
            segment,
            keyword.label,
            keyword.index,
            currentKeywords.length,
            segmentIndex,
            currentSegments.length,
          ),
        }))
        .filter((item) => item.score >= 2)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2);

      if (!rankedKeywords.length || !changedSegmentIndexes.includes(segmentIndex)) {
        return;
      }

      segmentToKeywords.set(
        segmentIndex,
        rankedKeywords.map((item) => item.id),
      );

      rankedKeywords.forEach((item) => {
        const existing = keywordToSegments.get(item.id) ?? [];
        keywordToSegments.set(item.id, [...existing, segmentIndex].slice(0, 2));
      });
    });

    return {
      tokens,
      keywordToSegments,
      segmentToKeywords,
    };
  }, [activeResultText, isRewound, orderedNodes, previousResultText, resultText]);
  const highlightedSegmentIndexes = hoveredKeywordId
    ? new Set(feedback.keywordToSegments.get(hoveredKeywordId) ?? [])
    : new Set<number>();
  const highlightedKeywordIds = hoveredSegmentIndex !== null
    ? new Set(feedback.segmentToKeywords.get(hoveredSegmentIndex) ?? [])
    : new Set<string>();
  const currentSegments = useMemo(() => buildSegments(feedback.tokens), [feedback.tokens]);
  const narrativeMarkers = useMemo(
    () => buildNarrativeMarkers(currentSegments, orderedNodes),
    [currentSegments, orderedNodes],
  );

  useEffect(() => {
    if (isRewound) {
      setHoveredKeywordId(null);
      setHoveredSegmentIndex(null);
      setHoveredStructureType(null);
    }
  }, [isRewound]);

  const updateNode = (id: string, patch: Partial<KeywordNode>) => {
    if (isRewound) {
      return;
    }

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
    if (isRewound || draggingId !== nodeId || !stageRef.current) {
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    const nextX = clamp(
      (event.clientX - rect.left) / scale - starCenterOffsetX,
      STAR.clampLeft,
      STAR.clampRight - STAR.width,
    );
    const nextY = clamp(
      (event.clientY - rect.top) / scale - starCenterOffsetY,
      STAR.clampTop,
      STAR.clampBottom - STAR.height,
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
              backgroundColor: BACKGROUND_COLOR,
              margin: "0px",
              padding: "0px",
              cursor: "pointer",
              border: "0px",
            }}
          >
            <svg
              width={BACK.width}
              height={BACK.height}
              viewBox={`0 0 ${BACK.width} ${BACK.height}`}
              style={{
                position: "absolute",
                left: "0px",
                top: "0px",
                display: "block",
                overflow: "visible",
              }}
            >
              <rect
                x="0.5"
                y="0.5"
                width={BACK.width - 1}
                height={BACK.height - 1}
                rx={BACK.radius}
                ry={BACK.radius}
                fill={BACKGROUND_COLOR}
                stroke={BACK.border}
                strokeWidth="1"
                shapeRendering="geometricPrecision"
              />
            </svg>
            <span style={{ position: "absolute", left: "41.33px", top: "14.67px" }}>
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

          <button
            type="button"
            onClick={() => {
              if (!canRewind) {
                return;
              }
              setIsRewound((current) => !current);
              onRewind();
            }}
            aria-label="Rewind previous keyword round"
            disabled={!canRewind}
            style={{
              position: "absolute",
              left: `${REWIND.x}px`,
              top: `${REWIND.y}px`,
              width: `${REWIND.size}px`,
              height: `${REWIND.size}px`,
              margin: "0px",
              padding: "0px",
              border: "0px",
              background: "transparent",
              cursor: canRewind ? "pointer" : "not-allowed",
              opacity: canRewind ? 1 : 0.32,
              transform: isRewound ? "rotate(180deg)" : "rotate(0deg)",
              transformOrigin: "center center",
              transition: "transform 240ms ease, opacity 180ms ease",
            }}
          >
            <HourglassIcon color={PRIMARY_COLOR} />
          </button>

          <svg
            width={GUIDE.width}
            height={GUIDE.height}
            viewBox={`0 0 ${GUIDE.width} ${GUIDE.height}`}
            style={{
              position: "absolute",
              left: `${GUIDE.left}px`,
              top: `${GUIDE.top}px`,
              overflow: "visible",
            }}
          >
            <rect
              x={isRewound ? 0 : GUIDE.strokeWidth / 2}
              y={isRewound ? 0 : GUIDE.strokeWidth / 2}
              width={isRewound ? GUIDE.width : GUIDE.width - GUIDE.strokeWidth}
              height={isRewound ? GUIDE.height : GUIDE.height - GUIDE.strokeWidth}
              rx={GUIDE.radius}
              ry={GUIDE.radius}
              fill={isRewound ? PRIMARY_COLOR : "none"}
              stroke={isRewound ? "none" : GUIDE.stroke}
              strokeWidth={isRewound ? 0 : GUIDE.strokeWidth}
              strokeDasharray={isRewound ? undefined : GUIDE.dashArray}
            />
          </svg>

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
                  x1={node.x + starCenterOffsetX}
                  y1={node.y + starCenterOffsetY}
                  x2={next.x + starCenterOffsetX}
                  y2={next.y + starCenterOffsetY}
                  stroke={lineColor}
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
              );
            })}
          </svg>

          {activeNodes.map((node) => (
            <div
              key={node.id}
              onMouseEnter={() => {
                if (!isRewound) {
                  setHoveredKeywordId(node.id);
                }
              }}
              onMouseLeave={() => {
                if (!isRewound) {
                  setHoveredKeywordId((current) => (current === node.id ? null : current));
                }
              }}
              style={{
                position: "absolute",
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${STAR.width}px`,
                height: `${STAR.height}px`,
              }}
            >
              <input
                value={node.label}
                onChange={(event) =>
                  updateNode(node.id, { label: event.target.value.slice(0, 12) })
                }
                placeholder="关键词"
                readOnly={isRewound}
                style={{
                  position: "absolute",
                  left: `${STAR.labelLeft}px`,
                  top: `${STAR.labelTop}px`,
                  width: `${STAR.labelWidth}px`,
                  height: `${STAR.labelHeight}px`,
                  border: "0px",
                  backgroundColor: "transparent",
                  padding: "0px",
                  margin: "0px",
                  color: node.label.trim() ? nodeColor : nodePlaceholderColor,
                  fontFamily:
                    '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
                  fontSize: "24px",
                  lineHeight: "24px",
                  textAlign: "center",
                  outline: "none",
                }}
              />

              <svg
                width={STAR.lineWidth}
                height="1"
                viewBox={`0 0 ${STAR.lineWidth} 1`}
                style={{
                  position: "absolute",
                  left: `${(STAR.width - STAR.lineWidth) / 2}px`,
                  top: `${STAR.lineTop}px`,
                }}
              >
                <line
                  x1="0"
                  y1="0.5"
                  x2={STAR.lineWidth}
                  y2="0.5"
                  stroke={lineColor}
                  strokeWidth="1"
                />
              </svg>

              <button
                type="button"
                onPointerDown={(event) => handlePointerDown(event, node.id)}
                onPointerMove={(event) => handlePointerMove(event, node.id)}
                onPointerUp={(event) => handlePointerUp(event, node.id)}
                onPointerCancel={(event) => handlePointerUp(event, node.id)}
                title="拖拽关键词"
                style={{
                  position: "absolute",
                  left: `${starLeft}px`,
                  top: `${STAR.starTop}px`,
                  width: `${STAR.starSize}px`,
                  height: `${STAR.starSize}px`,
                  margin: "0px",
                  padding: "0px",
                  border: "0px",
                  backgroundColor: "transparent",
                  cursor: isRewound ? "default" : "grab",
                  touchAction: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    transform: `scale(${STAR.starSize / 80})`,
                    transformOrigin: "center center",
                    display: "inline-flex",
                    filter: highlightedKeywordIds.has(node.id)
                      ? "drop-shadow(0 0 6px rgba(255,255,255,0.65))"
                      : "none",
                    transition: "filter 160ms ease",
                  }}
                >
                  <StarIcon
                    outerFill={isRewound ? PRIMARY_COLOR : BACKGROUND_COLOR}
                    outerStroke={lineColor}
                    innerFill={starInnerColor}
                  />
                </span>
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={onGenerate}
            disabled={confirmDisabled}
            style={{
              position: "absolute",
              left: `${CONFIRM.x}px`,
              top: `${CONFIRM.y}px`,
              width: `${CONFIRM.width}px`,
              height: `${CONFIRM.height}px`,
              borderRadius: `${CONFIRM.radius}px`,
              border: "0px",
              backgroundColor: confirmDisabled ? CONFIRM.disabledBg : CONFIRM.bg,
              margin: "0px",
              padding: "0px",
              cursor: confirmDisabled ? "not-allowed" : "pointer",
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
              overflow: "visible",
              color: isRewound ? PLACEHOLDER_COLOR : RESULT.color,
              fontFamily:
                '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
              fontSize: "18px",
              lineHeight: "28px",
              whiteSpace: "pre-wrap",
              zIndex: 3,
            }}
          >
            {errorMessage
              ? errorMessage
              : feedback.tokens.map((token, index) => {
                  if (token.kind === "break") {
                    return <span key={`break-${index}`}>{token.text}</span>;
                  }

                  const isKeywordRelated = highlightedSegmentIndexes.has(token.segmentIndex);
                  const isActiveSegment = hoveredSegmentIndex === token.segmentIndex;
                  const isEntry = narrativeMarkers.entryIndex === token.segmentIndex;
                  const isFocus = narrativeMarkers.focusIndex === token.segmentIndex;
                  const isEnding = narrativeMarkers.endingIndex === token.segmentIndex;
                  const structureLabel = isEntry
                    ? "叙事进入点"
                    : isFocus
                      ? "描写重心"
                      : isEnding
                        ? "结尾落点"
                        : null;
                  return (
                    <span
                      key={`segment-${token.segmentIndex}`}
                      onMouseEnter={() => {
                        if (!isRewound && isKeywordRelated) {
                          setHoveredSegmentIndex(token.segmentIndex);
                        }
                        if (structureLabel) {
                          setHoveredStructureType(
                            isEntry ? "entry" : isFocus ? "focus" : "ending",
                          );
                        }
                      }}
                      onMouseLeave={() => {
                        if (!isRewound && isKeywordRelated) {
                          setHoveredSegmentIndex((current) =>
                            current === token.segmentIndex ? null : current,
                          );
                        }
                        if (structureLabel) {
                          setHoveredStructureType((current) =>
                            current === (isEntry ? "entry" : isFocus ? "focus" : "ending")
                              ? null
                              : current,
                          );
                        }
                      }}
                      style={{
                        backgroundColor: isActiveSegment || isKeywordRelated
                          ? FEEDBACK_HIGHLIGHT_ACTIVE
                          : isFocus
                            ? STRUCTURE_HIGHLIGHT
                          : "transparent",
                        borderRadius:
                          isKeywordRelated || isFocus ? "6px" : "0px",
                        boxShadow: "none",
                        cursor: isKeywordRelated ? "pointer" : "text",
                        padding:
                          isKeywordRelated || isFocus ? "0 3px" : "0",
                        WebkitBoxDecorationBreak: "clone",
                        textDecorationLine: isEntry ? "underline" : "none",
                        textDecorationStyle: isEntry ? "wavy" : "solid",
                        textDecorationColor: isEntry ? STRUCTURE_LINE_COLOR : "transparent",
                        textDecorationThickness: isEntry ? "0.8px" : undefined,
                        textUnderlineOffset: isEntry ? "3px" : undefined,
                        transition:
                          "background-color 160ms ease, box-shadow 160ms ease, text-decoration-color 160ms ease",
                        position: structureLabel ? "relative" : "static",
                      }}
                    >
                      {isEnding ? <EndingMarkedText text={token.text} /> : token.text}
                      {structureLabel &&
                        hoveredStructureType ===
                          (isEntry ? "entry" : isFocus ? "focus" : "ending") && (
                          <span
                            style={{
                              position: "absolute",
                              left: "0",
                              top: "100%",
                              marginTop: "6px",
                              padding: "2px 6px",
                              borderRadius: "999px",
                              backgroundColor: STRUCTURE_TOOLTIP_BG,
                              border: "1px solid rgba(214, 191, 128, 0.5)",
                              color: PRIMARY_COLOR,
                              fontSize: "10px",
                              lineHeight: "14px",
                              whiteSpace: "nowrap",
                              boxShadow: "0 4px 12px rgba(70, 78, 65, 0.08)",
                              pointerEvents: "none",
                              zIndex: 2,
                            }}
                          >
                            {structureLabel}
                          </span>
                        )}
                    </span>
                  );
                })}
          </div>
        </div>
      </div>
    </section>
  );
}
