import { useEffect, useState } from "react";

type MoodQuadrantStepProps = {
  value: string;
  onSelect: (value: string) => void;
  onNext: () => void;
};

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;
const BACKGROUND_COLOR = "#B5B4AE";

const TITLE = {
  x: 60,
  y: 100,
  fontSize: 110,
  lineHeight: 110,
  color: "#FAF9F5",
  letterSpacing: -5,
} as const;

const SUBTITLE = {
  x: 60,
  y: 230,
  fontSize: 24,
  lineHeight: 33,
  color: "#FAF9F5",
} as const;

const CARD = {
  width: 472,
  height: 614,
  upperRowY: 306,
  lowerRowY: 426,
  radius: 16,
  shadowUpper: "drop-shadow(0px 18px 28px rgba(70, 78, 65, 0.14))",
  shadowLower: "drop-shadow(0px -18px 28px rgba(70, 78, 65, 0.14))",
} as const;

const CARDS = [
  {
    id: "warm-calm",
    image: "images/figma-image-15.png",
    x: 60,
    y: CARD.upperRowY + 50,
  },
  {
    id: "warm-tense",
    image: "images/figma-image-18.png",
    x: 516,
    y: CARD.lowerRowY,
  },
  {
    id: "cold-calm",
    image: "images/figma-image-23.png",
    x: 972,
    y: CARD.upperRowY + 50,
  },
  {
    id: "cold-tense",
    image: "images/figma-image-20.png",
    x: 1388,
    y: CARD.lowerRowY,
  },
] as const;

export function MoodQuadrantStep({
  onSelect,
  onNext,
}: MoodQuadrantStepProps) {
  const [viewport, setViewport] = useState({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  });
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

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

  const handleCardClick = (nextValue: string) => {
    onSelect(nextValue);
    onNext();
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
          style={{
            position: "relative",
            width: `${CANVAS_WIDTH}px`,
            height: `${CANVAS_HEIGHT}px`,
            overflow: "hidden",
            backgroundColor: BACKGROUND_COLOR,
          }}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/mood-background.png`}
            alt=""
            aria-hidden="true"
            draggable={false}
            style={{
              position: "absolute",
              left: "0px",
              top: "0px",
              width: `${CANVAS_WIDTH}px`,
              height: `${CANVAS_HEIGHT}px`,
              objectFit: "cover",
              opacity: 0.5,
              pointerEvents: "none",
              userSelect: "none",
            }}
          />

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
            MOOD BOARD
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
            选择一组情绪线索，找到你想写的感觉
          </p>

          {CARDS.map((card) => {
            const isHovered = hoveredCardId === card.id;
            const shadowFilter =
              card.y === CARD.lowerRowY ? CARD.shadowLower : CARD.shadowUpper;

            return (
            <div
              key={card.id}
              style={{
                position: "absolute",
                left: `${card.x}px`,
                top: `${card.y}px`,
                width: `${CARD.width}px`,
                height: `${CARD.height}px`,
                filter: shadowFilter,
                transform: isHovered ? "scale(1.2)" : "scale(1)",
                transformOrigin: "center center",
                transition: "transform 240ms ease",
                zIndex: isHovered ? 10 : 1,
              }}
            >
              <button
                type="button"
                onClick={() => handleCardClick(card.id)}
                onMouseEnter={() => setHoveredCardId(card.id)}
                onMouseLeave={() =>
                  setHoveredCardId((current) =>
                    current === card.id ? null : current,
                  )
                }
                aria-label={card.id}
                style={{
                  width: `${CARD.width}px`,
                  height: `${CARD.height}px`,
                  margin: "0px",
                  padding: "0px",
                  border: "0px",
                  backgroundColor: "transparent",
                  overflow: "hidden",
                  cursor: "pointer",
                  borderRadius: `${CARD.radius}px`,
                  clipPath: `inset(0px round ${CARD.radius}px)`,
                  WebkitClipPath: `inset(0px round ${CARD.radius}px)`,
                }}
              >
                <img
                  src={`${import.meta.env.BASE_URL}${card.image}`}
                  alt=""
                  draggable={false}
                  style={{
                    display: "block",
                    width: `${CARD.width}px`,
                    height: `${CARD.height}px`,
                    objectFit: "cover",
                    borderRadius: `${CARD.radius}px`,
                    clipPath: `inset(0px round ${CARD.radius}px)`,
                    WebkitClipPath: `inset(0px round ${CARD.radius}px)`,
                  }}
                />
              </button>
            </div>
          )})}
        </div>
      </div>
    </section>
  );
}
