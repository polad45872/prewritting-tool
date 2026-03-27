import { Button, Card } from "@/components/literary-ui";

type FocusTypeStepProps = {
  value: string;
  onSelect: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
};

const options = [
  {
    id: "relationship",
    label: "关系",
    description: "偏人与人的关系引发",
    className:
      "bg-gradient-to-b from-[#6e7a94] via-[#6b4a67] to-[#e96a18] text-white",
  },
  {
    id: "scene",
    label: "场景",
    description: "偏环境与外部事件引发",
    className:
      "bg-gradient-to-b from-[#5a3108] via-[#8b540d] to-[#d59b22] text-white",
  },
  {
    id: "emotion",
    label: "情绪",
    description: "偏人物自身情感引发",
    className:
      "bg-gradient-to-b from-[#12161f] via-[#43321d] to-[#f0d17a] text-white",
  },
];

export function FocusTypeStep({
  value,
  onSelect,
  onBack,
  onNext,
}: FocusTypeStepProps) {
  return (
    <Card className="space-y-6 p-4 sm:p-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">第二步</p>
        <h2 className="text-2xl font-serif">关系 / 场景 / 情绪偏向</h2>
        <p className="text-sm text-muted-foreground">
          这里先用三个色块卡片占位，后面再替换成图片标签。
        </p>
      </div>

      <div className="rounded-2xl bg-[#d79c2a] p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {options.map((option) => {
            const isSelected = value === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelect(option.id)}
                className={`relative min-h-[260px] rounded-sm p-6 text-left shadow-md transition ${
                  option.className
                } ${
                  isSelected
                    ? "scale-[1.01] ring-4 ring-white/80"
                    : "opacity-90 hover:opacity-100"
                }`}
              >
                <div className="flex h-full flex-col justify-end">
                  <div className="space-y-2">
                    <div className="text-3xl font-serif tracking-wide">
                      {option.label}
                    </div>
                    <div className="text-sm leading-6 text-white/90">
                      {option.description}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-medium tracking-widest text-black">
                    已选择
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          上一步
        </Button>
        <Button type="button" onClick={onNext} disabled={!value}>
          下一步
        </Button>
      </div>
    </Card>
  );
}
