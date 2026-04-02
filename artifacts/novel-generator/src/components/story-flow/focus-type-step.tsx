import { useEffect, useState } from "react";

type FocusTypeStepProps = {
  value: string;
  onSelect: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
};

const CANVAS_WIDTH = 1920;
const CANVAS_HEIGHT = 1080;
const BACKGROUND_COLOR = "#FAF9F5";

const TITLE = {
  x: 60,
  y: 400,
  fontSize: 64,
  lineHeight: 70,
  color: "#464E41",
  letterSpacing: -2,
} as const;

const SUBTITLE = {
  x: 60,
  y: 575,
  fontSize: 24,
  lineHeight: 33,
  color: "#464E41",
} as const;

const GROUP = {
  top: 155,
  width: 342,
  height: 521,
  radius: 5,
  stroke: "#464E41",
  strokeWidth: 1,
  imageWidth: 307,
  imageHeight: 476,
  gap: 120,
  firstX: 507,
} as const;

const SELECTOR = {
  size: 50,
  topOffset: 28,
  textOffsetX: 74,
  textOffsetY: 2,
  stroke: "#464E41",
  fill: "#464E41",
} as const;

const ACTION = {
  width: 160,
  height: 80,
  bottom: 80,
  left: 60,
  right: 1700,
  radius: 40,
  stroke: "#464E41",
  fill: "#464E41",
  bg: "#FAF9F5",
} as const;

const OPTIONS = [
  {
    id: "scene",
    title: "场景 .",
    image: "images/step2-scene.png",
    x: GROUP.firstX,
    descriptionLine1: "先写空间、光线、声音或异常",
    descriptionLine2: "故事先进入那个时刻",
  },
  {
    id: "relationship",
    title: "关系 .",
    image: "images/step2-relation.png",
    x: GROUP.firstX + GROUP.width + GROUP.gap,
    descriptionLine1: "先写人物之间的距离、互动或张力",
    descriptionLine2: "故事在人之间开始",
  },
  {
    id: "emotion",
    title: "情绪 .",
    image: "images/step2-mood.png",
    x: GROUP.firstX + (GROUP.width + GROUP.gap) * 2,
    descriptionLine1: "先写人物当下的感受与反应",
    descriptionLine2: "故事先进入内心",
  },
] as const;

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

function ArrowRight() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M9.5 4.5L17 12L9.5 19.5"
        stroke="#FAF9F5"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FocusTypeStep({
  value,
  onSelect,
  onBack,
  onNext,
}: FocusTypeStepProps) {
  const [viewport, setViewport] = useState({
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
  });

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
            backgroundColor: BACKGROUND_COLOR,
            overflow: "hidden",
          }}
        >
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
              whiteSpace: "pre-line",
            }}
          >
            {"HOW IT\nSTARTS"}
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
              whiteSpace: "pre-line",
            }}
          >
            {"选择开头的切入方式\n你想从哪里开始？"}
          </p>

          {OPTIONS.map((option) => {
            const isSelected = value === option.id;

            return (
              <div
                key={option.id}
                style={{
                  position: "absolute",
                  left: `${option.x}px`,
                  top: `${GROUP.top}px`,
                  width: `${GROUP.width}px`,
                  height: "650px",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: "0px",
                    top: "0px",
                    color: "#464E41",
                    fontFamily:
                      '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
                    fontSize: "24px",
                    lineHeight: "34px",
                    fontWeight: 600,
                  }}
                >
                  {option.title}
                </div>

                <button
                  type="button"
                  onClick={() => onSelect(option.id)}
                  aria-label={option.id}
                  style={{
                    position: "absolute",
                    left: "0px",
                    top: "58px",
                    width: `${GROUP.width}px`,
                    height: `${GROUP.height}px`,
                    margin: "0px",
                    padding: "0px",
                    border: "0px",
                    backgroundColor: "transparent",
                    cursor: "pointer",
                  }}
                >
                  <svg
                    width={GROUP.width}
                    height={GROUP.height}
                    viewBox={`0 0 ${GROUP.width} ${GROUP.height}`}
                    style={{
                      position: "absolute",
                      left: "0px",
                      top: "0px",
                      display: "block",
                      overflow: "visible",
                    }}
                  >
                    <rect
                      x={GROUP.strokeWidth / 2}
                      y={GROUP.strokeWidth / 2}
                      width={GROUP.width - GROUP.strokeWidth}
                      height={GROUP.height - GROUP.strokeWidth}
                      rx={GROUP.radius}
                      ry={GROUP.radius}
                      fill="none"
                      stroke={GROUP.stroke}
                      strokeWidth={GROUP.strokeWidth}
                      shapeRendering="geometricPrecision"
                    />
                  </svg>
                  <img
                    src={`${import.meta.env.BASE_URL}${option.image}`}
                    alt=""
                    draggable={false}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: `${GROUP.imageWidth}px`,
                      height: `${GROUP.imageHeight}px`,
                      objectFit: "cover",
                      display: "block",
                      transform: "translate(-50%, -50%)",
                    }}
                  />
                </button>

                <div
                  style={{
                    position: "absolute",
                    left: "0px",
                    top: `${58 + GROUP.height + SELECTOR.topOffset}px`,
                    width: `${GROUP.width}px`,
                    height: "72px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onSelect(option.id)}
                    aria-label={`${option.id}-selector`}
                    style={{
                      position: "absolute",
                      left: "0px",
                      top: "0px",
                      width: `${SELECTOR.size}px`,
                      height: `${SELECTOR.size}px`,
                      margin: "0px",
                      padding: "0px",
                      border: "0px",
                      backgroundColor: "transparent",
                      cursor: "pointer",
                    }}
                  >
                    <svg
                      width={SELECTOR.size}
                      height={SELECTOR.size}
                      viewBox={`-1 -1 ${SELECTOR.size + 2} ${SELECTOR.size + 2}`}
                      style={{
                        position: "absolute",
                        left: "0px",
                        top: "0px",
                        display: "block",
                        overflow: "visible",
                      }}
                    >
                      <circle
                        cx={SELECTOR.size / 2}
                        cy={SELECTOR.size / 2}
                        r={SELECTOR.size / 2 - 1.5}
                        fill={isSelected ? SELECTOR.fill : "none"}
                        stroke={SELECTOR.stroke}
                        strokeWidth="1"
                        shapeRendering="geometricPrecision"
                      />
                    </svg>
                  </button>
                  <div
                    style={{
                      position: "absolute",
                      left: `${SELECTOR.textOffsetX}px`,
                      top: `${SELECTOR.textOffsetY}px`,
                      color: "#464E41",
                      fontFamily:
                        '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
                      fontSize: "16px",
                      lineHeight: "24px",
                      fontWeight: 400,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {`${option.descriptionLine1}\n${option.descriptionLine2}`}
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onBack}
            aria-label="Back to step one"
            style={{
              position: "absolute",
              left: `${ACTION.left}px`,
              top: `${CANVAS_HEIGHT - ACTION.bottom - ACTION.height}px`,
              width: `${ACTION.width}px`,
              height: `${ACTION.height}px`,
              margin: "0px",
              padding: "0px",
              border: "0px",
              backgroundColor: ACTION.bg,
              cursor: "pointer",
            }}
          >
            <svg
              width={ACTION.width}
              height={ACTION.height}
              viewBox={`0 0 ${ACTION.width} ${ACTION.height}`}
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
                width={ACTION.width - 1}
                height={ACTION.height - 1}
                rx={ACTION.radius}
                ry={ACTION.radius}
                fill={ACTION.bg}
                stroke={ACTION.stroke}
                strokeWidth="1"
                shapeRendering="geometricPrecision"
              />
            </svg>
            <span
              style={{
                position: "absolute",
                left: "68px",
                top: "28px",
              }}
            >
              <ArrowLeft />
            </span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!value}
            aria-label="Confirm selection"
            style={{
              position: "absolute",
              left: `${ACTION.right}px`,
              top: `${CANVAS_HEIGHT - ACTION.bottom - ACTION.height}px`,
              width: `${ACTION.width}px`,
              height: `${ACTION.height}px`,
              margin: "0px",
              padding: "0px",
              borderRadius: `${ACTION.radius}px`,
              border: "0px",
              backgroundColor: ACTION.fill,
              cursor: value ? "pointer" : "not-allowed",
              opacity: value ? 1 : 0.45,
            }}
          >
            <span
              style={{
                position: "absolute",
                left: "68px",
                top: "28px",
              }}
            >
              <ArrowRight />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
