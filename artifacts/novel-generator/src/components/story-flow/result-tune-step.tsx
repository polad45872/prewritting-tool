import { Button, Card } from "@/components/literary-ui";

type ResultTuneStepProps = {
  result?: string;
  revisionInstruction: string;
  onRevisionChange: (value: string) => void;
  onBack: () => void;
};

export function ResultTuneStep({
  result,
  revisionInstruction,
  onRevisionChange,
  onBack,
}: ResultTuneStepProps) {
  return (
    <Card className="space-y-6 p-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">第四步</p>
        <h2 className="text-2xl font-serif">结果展示与微调</h2>
        <p className="text-sm text-muted-foreground">
          先展示当前结果，并保留一个微调输入框给下一轮重写使用。
        </p>
      </div>

      <div className="min-h-[240px] whitespace-pre-wrap rounded-xl border border-border bg-card p-5 leading-8 text-foreground/90">
        {result || "暂无结果"}
      </div>

      <div className="space-y-3">
        <label className="block text-sm text-muted-foreground">
          微调方向
        </label>
        <textarea
          value={revisionInstruction}
          onChange={(event) => onRevisionChange(event.target.value)}
          className="flex min-h-[96px] w-full resize-none rounded-xl border border-input bg-background/50 px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="例如：更克制一些 / 更冷 / 减少情节推进"
        />
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          返回上一步
        </Button>
        <Button type="button" disabled>
          微调功能待接入
        </Button>
      </div>
    </Card>
  );
}
