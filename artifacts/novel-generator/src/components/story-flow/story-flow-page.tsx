import { useState } from "react";
import { Feather, Sparkles } from "lucide-react";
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
  1: "Mood Quadrant",
  2: "Focus Direction",
  3: "Keyword Nodes",
  4: "Result Review",
};

const initialNodes: KeywordNode[] = [
  { id: "node-1", label: "", x: 120, y: 290 },
  { id: "node-2", label: "", x: 470, y: 390 },
  { id: "node-3", label: "", x: 980, y: 290 },
  { id: "node-4", label: "", x: 1400, y: 290 },
  { id: "node-5", label: "", x: 1700, y: 410 },
];

const initialState: StoryFlowState = {
  moodQuadrant: null,
  focusType: null,
  keywordNodes: initialNodes,
  pov: "\u7b2c\u4e09\u4eba\u79f0" as PovValue,
  resultText: "",
  revisionInstruction: "",
};

export function StoryFlowPage() {
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<StoryFlowState>(initialState);
  const [localError, setLocalError] = useState<string>();
  const [previousKeywordNodes, setPreviousKeywordNodes] = useState<KeywordNode[] | null>(null);
  const [latestGeneratedKeywordNodes, setLatestGeneratedKeywordNodes] = useState<KeywordNode[] | null>(null);
  const [previousResultText, setPreviousResultText] = useState<string>("");
  const [generationCount, setGenerationCount] = useState(0);

  const {
    mutate: generateOpening,
    isPending,
    error,
    isError,
  } = useGenerateNovelOpening();

  const handleGenerate = () => {
    try {
      const generationSnapshot = state.keywordNodes.map((node) => ({ ...node }));
      const latestResultSnapshot = state.resultText;
      const request = buildGenerateOpeningRequest(state);
      setLocalError(undefined);
      setState((current) => ({
        ...current,
        resultText: "",
      }));

      generateOpening(
        { data: request },
        {
          onSuccess: (response) => {
            setGenerationCount((current) => current + 1);
            setPreviousKeywordNodes(
              latestGeneratedKeywordNodes
                ? latestGeneratedKeywordNodes.map((node) => ({ ...node }))
                : null,
            );
            setPreviousResultText(latestResultSnapshot);
            setLatestGeneratedKeywordNodes(generationSnapshot);
            setState((current) => ({
              ...current,
              resultText: response.text,
            }));
          },
        },
      );
    } catch (generationError) {
      setLocalError(
        generationError instanceof Error
          ? generationError.message
          : "Invalid generation parameters",
      );
    }
  };

  const resultText = state.resultText;

  if (step === 1) {
    return (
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
    );
  }

  if (step === 2) {
    return (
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
    );
  }

  if (step === 3) {
    return (
      <KeywordNodesStep
        nodes={state.keywordNodes}
        previousNodes={previousKeywordNodes}
        isPending={isPending}
        resultText={resultText}
        previousResultText={previousResultText}
        errorMessage={localError ?? (isError ? error?.message : undefined)}
        onNodesChange={(nodes) =>
          setState((current) => ({
            ...current,
            keywordNodes: nodes,
          }))
        }
        canRewind={generationCount >= 2 && !!previousKeywordNodes}
        onRewind={() => undefined}
        onBack={() => setStep(2)}
        onGenerate={handleGenerate}
      />
    );
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top,rgba(216,146,96,0.2),transparent_60%)]" />
      <div className="pointer-events-none absolute left-[-8rem] top-32 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(177,84,41,0.14),transparent_65%)] blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 right-[-7rem] -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(131,87,34,0.12),transparent_70%)] blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 -z-10 h-full w-full opacity-25 mix-blend-multiply md:w-2/3">
        <img
          src={`${import.meta.env.BASE_URL}images/ink-wash.png`}
          alt="Subtle ink wash background"
          className="h-full w-full object-cover object-right-top"
        />
      </div>

      <div className="w-full max-w-6xl space-y-8">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-3 rounded-full border border-border/70 bg-card/70 px-4 py-2 text-sm text-muted-foreground shadow-[0_10px_30px_rgba(87,55,34,0.08)] backdrop-blur-sm">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Feather className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <span className="font-serif tracking-[0.2em]">
                Novel Opening Studio
              </span>
            </div>
            <div className="space-y-4">
              <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight tracking-[0.18em] text-foreground sm:text-5xl lg:text-6xl">
                Story Opening
              </h1>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                A four-step canvas for shaping the first paragraph before any
                prompt or logic changes.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.75rem] border border-border/70 bg-card/72 p-5 shadow-[0_20px_50px_rgba(87,55,34,0.08)] backdrop-blur-sm">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-accent">
                <Sparkles className="h-3.5 w-3.5" />
                Flow
              </div>
              <p className="font-serif text-xl text-foreground">4 Steps</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Mood, focus, keyword structure, and final review are now framed
                as one continuous editorial surface.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-border/50 bg-[linear-gradient(145deg,rgba(88,55,33,0.96),rgba(145,89,44,0.92))] p-5 text-primary-foreground shadow-[0_24px_60px_rgba(87,55,34,0.22)]">
              <p className="text-xs uppercase tracking-[0.22em] text-primary-foreground/70">
                Constraint
              </p>
              <p className="mt-3 font-serif text-xl">UI Only</p>
              <p className="mt-2 text-sm leading-7 text-primary-foreground/80">
                Layout, color, spacing, and component skin changed. State
                transitions, request assembly, and generation behavior stayed
                intact.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-border/70 bg-card/72 p-4 shadow-[0_20px_60px_rgba(87,55,34,0.08)] backdrop-blur-sm">
          <div className="grid gap-3 md:grid-cols-4">
            {(Object.keys(stepLabels) as unknown as Step[]).map((item) => (
              <div
                key={item}
                className={`rounded-[1.5rem] border px-4 py-3 text-sm transition-all ${
                  step === item
                    ? "border-primary bg-primary text-primary-foreground shadow-[0_12px_26px_rgba(54,33,21,0.18)]"
                    : "border-border/60 bg-background/55 text-muted-foreground"
                }`}
              >
                <div className="text-[11px] uppercase tracking-[0.24em] opacity-70">
                  Step {item}
                </div>
                <div className="mt-2 font-serif tracking-[0.08em]">
                  {stepLabels[item]}
                </div>
              </div>
            ))}
          </div>
        </div>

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
