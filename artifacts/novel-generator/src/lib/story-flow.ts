import type { KeywordNode } from "@/components/story-flow/keyword-node-canvas";

export type MoodQuadrantValue =
  | "warm-calm"
  | "cold-calm"
  | "warm-tense"
  | "cold-tense";

export type FocusTypeValue = "relationship" | "scene" | "emotion";

export type PovValue = "第一人称" | "第三人称";

export type StoryFlowState = {
  moodQuadrant: MoodQuadrantValue | null;
  focusType: FocusTypeValue | null;
  keywordNodes: KeywordNode[];
  pov: PovValue;
  resultText: string;
  revisionInstruction: string;
};

export function parseMoodQuadrant(value: MoodQuadrantValue) {
  const [temperature, tension] = value.split("-") as [
    "warm" | "cold",
    "calm" | "tense",
  ];

  return {
    quadrant: value,
    temperature,
    tension,
  };
}

export function buildKeywordNodePayload(nodes: KeywordNode[]) {
  const sorted = [...nodes]
    .filter((node) => node.label.trim())
    .sort((a, b) => a.x - b.x);

  const minY = Math.min(...sorted.map((node) => node.y), 0);
  const maxY = Math.max(...sorted.map((node) => node.y), 1);
  const range = Math.max(maxY - minY, 1);

  return sorted.map((node, index) => {
    const normalized = (node.y - minY) / range;
    const weight = Number((1 - normalized).toFixed(2));

    return {
      label: node.label.trim(),
      order: index,
      weight,
    };
  });
}

export function buildGenerateOpeningRequest(state: StoryFlowState) {
  if (!state.moodQuadrant) {
    throw new Error("情绪四象限未选择");
  }

  if (!state.focusType) {
    throw new Error("关系偏向未选择");
  }

  const keywordNodes = buildKeywordNodePayload(state.keywordNodes);

  if (!keywordNodes.length) {
    throw new Error("请至少输入一个关键词节点");
  }

  return {
    moodQuadrant: parseMoodQuadrant(state.moodQuadrant),
    focusType: state.focusType,
    keywordNodes,
    pov: state.pov,
    revisionInstruction: state.revisionInstruction.trim() || undefined,
  };
}
