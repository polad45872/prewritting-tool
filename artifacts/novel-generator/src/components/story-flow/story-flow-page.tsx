import { useState } from "react";
import { Feather } from "lucide-react";
import { useGenerateNovelOpening } from "@workspace/api-client-react";
import { MoodQuadrantStep } from "./mood-quadrant-step";
import { FocusTypeStep } from "./focus-type-step";
import { KeywordNodesStep } from "./keyword-nodes-step";
import { ResultTuneStep } from "./result-tune-step";
import type { KeywordNode } from "./keyword-node-canvas";
import {
  buildGenerateOpeningRequest,
  type FocusTypeValue,
  type MoodQuadrantValue,
  type PovValue,
  type StoryFlowState,
} from "@/lib/story-flow";

type Step = 1 | 2 | 3 | 4;

const stepLabels: Record<Step, string> = {
  1: "情绪四象限",
  2: "关系 / 场景 / 情绪偏向",
  3: "关键词节点",
  4: "结果展示与微调",
};

const initialNodes: KeywordNode[] = [
  { id: "node-1", label: "", x: 48, y: 96 },
  { id: "node-2", label: "", x: 190, y: 190 },
  { id: "node-3", label: "", x: 340, y: 56 },
  { id: "node-4", label: "", x: 500, y: 148 },
  { id: "node-5", label: "", x: 660, y: 180 },
];

const initialState: StoryFlowState = {
  moodQuadrant: null,
  focusType: null,
  keywordNodes: initialNodes,
  pov: "第三人称",
  resultText: "",
  revisionInstruction: "",
};

export function StoryFlowPage() {
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<StoryFlowState>(initialState);
  const [localError, setLocalError] = useState<string>();

  const {
    mutate: generateOpening,
    isPending,
    data,
    error,
    isError,
  } = useGenerateNovelOpening();

  const handleGenerate = () => {
    try {
      const request = buildGenerateOpeningRequest(state);
      setLocalError(undefined);

      generateOpening(
        { data: request },
        {
          onSuccess: (response) => {
            setState((current) => ({
              ...current,
              resultText: response.text,
            }));
            setStep(4);
          },
        },
      );
    } catch (generationError) {
      setLocalError(
        generationError instanceof Error
          ? generationError.message
          : "生成参数有误",
      );
    }
  };

  const resultText = data?.text ?? state.resultText;

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute right-0 top-0 -z-10 h-full w-full opacity-30 mix-blend-multiply md:h-full md:w-2/3">
        <img
          src={`${import.meta.env.BASE_URL}images/ink-wash.png`}
          alt="Subtle ink wash background"
          className="h-full w-full object-cover object-right-top"
        />
      </div>

      <div className="w-full max-w-4xl space-y-8">
        <div className="space-y-4 text-center">
          <div className="mb-2 inline-flex items-center justify-center rounded-full bg-muted/50 p-3">
            <Feather className="h-6 w-6 text-foreground/80" strokeWidth={1.5} />
          </div>
          <h1 className="font-serif text-4xl font-bold tracking-widest text-foreground sm:text-5xl">
            故事起笔
          </h1>
          <p className="font-serif text-lg tracking-widest text-muted-foreground">
            四步式起笔流程
          </p>
        </div>

        <div className="flex flex-wrap gap-2 rounded-2xl border border-border/70 bg-card/80 p-4">
          {(Object.keys(stepLabels) as unknown as Step[]).map((item) => (
            <div
              key={item}
              className={`rounded-full px-3 py-1.5 text-sm ${
                step === item
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {item}. {stepLabels[item]}
            </div>
          ))}
        </div>

        {step === 1 && (
          <MoodQuadrantStep
            value={state.moodQuadrant ?? ""}
            onSelect={(value) =>
              setState((current) => ({
                ...current,
                moodQuadrant: value as MoodQuadrantValue,
              }))
            }
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <FocusTypeStep
            value={state.focusType ?? ""}
            onSelect={(value) =>
              setState((current) => ({
                ...current,
                focusType: value as FocusTypeValue,
              }))
            }
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <KeywordNodesStep
            nodes={state.keywordNodes}
            pov={state.pov}
            isPending={isPending}
            errorMessage={localError ?? (isError ? error?.message : undefined)}
            onNodesChange={(nodes) =>
              setState((current) => ({
                ...current,
                keywordNodes: nodes,
              }))
            }
            onPovChange={(pov) =>
              setState((current) => ({
                ...current,
                pov: pov as PovValue,
              }))
            }
            onBack={() => setStep(2)}
            onGenerate={handleGenerate}
          />
        )}

        {step === 4 && (
          <ResultTuneStep
            result={resultText}
            revisionInstruction={state.revisionInstruction}
            onRevisionChange={(value) =>
              setState((current) => ({
                ...current,
                revisionInstruction: value,
              }))
            }
            onBack={() => setStep(3)}
          />
        )}
      </div>
    </div>
  );
}
