import { AlertCircle } from "lucide-react";
import {
  Button,
  Card,
  Label,
  SegmentedControl,
} from "@/components/literary-ui";
import {
  KeywordNodeCanvas,
  type KeywordNode,
} from "./keyword-node-canvas";

type KeywordNodesStepProps = {
  nodes: KeywordNode[];
  pov: "第一人称" | "第三人称";
  isPending: boolean;
  errorMessage?: string;
  onNodesChange: (nodes: KeywordNode[]) => void;
  onPovChange: (value: "第一人称" | "第三人称") => void;
  onBack: () => void;
  onGenerate: () => void;
};

export function KeywordNodesStep({
  nodes,
  pov,
  isPending,
  errorMessage,
  onNodesChange,
  onPovChange,
  onBack,
  onGenerate,
}: KeywordNodesStepProps) {
  return (
    <Card className="space-y-6 p-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">第三步</p>
        <h2 className="text-2xl font-serif">关键词节点</h2>
        <p className="text-sm text-muted-foreground">
          保留五个可拖拽节点。左右代表进入顺序，高低代表关键程度。
        </p>
      </div>

      <div className="space-y-3">
        <Label>关键词 / 节点</Label>
        <KeywordNodeCanvas nodes={nodes} onChange={onNodesChange} />
      </div>

      <div className="space-y-3">
        <Label>叙事视角</Label>
        <SegmentedControl
          options={["第一人称", "第三人称"]}
          value={pov}
          onChange={(value) =>
            onPovChange(value as "第一人称" | "第三人称")
          }
        />
      </div>

      {errorMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          上一步
        </Button>
        <Button
          type="button"
          onClick={onGenerate}
          disabled={!nodes.some((node) => node.label.trim()) || isPending}
        >
          {isPending ? "生成中..." : "生成"}
        </Button>
      </div>
    </Card>
  );
}
