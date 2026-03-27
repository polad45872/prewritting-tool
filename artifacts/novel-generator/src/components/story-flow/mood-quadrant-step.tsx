import { Button, Card } from "@/components/literary-ui";

type MoodQuadrantStepProps = {
  value: string;
  onSelect: (value: string) => void;
  onNext: () => void;
};

const options = [
  {
    id: "warm-calm",
    label: "暖 + 平静",
    className: "bg-[#d79c2a] text-black",
  },
  {
    id: "cold-calm",
    label: "冷 + 平静",
    className: "bg-[#58c0c8] text-black",
  },
  {
    id: "warm-tense",
    label: "暖 + 紧绷",
    className: "bg-[#cc2323] text-black",
  },
  {
    id: "cold-tense",
    label: "冷 + 紧绷",
    className: "bg-[#5b35c7] text-black",
  },
];

export function MoodQuadrantStep({
  value,
  onSelect,
  onNext,
}: MoodQuadrantStepProps) {
  return (
    <Card className="space-y-6 p-4 sm:p-6">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">第一步</p>
        <h2 className="text-2xl font-serif">情绪四象限</h2>
        <p className="text-sm text-muted-foreground">
          先选开头的整体温度与紧张程度。
        </p>
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border sm:grid-cols-2">
        {options.map((option) => {
          const isSelected = value === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              className={`relative flex min-h-[180px] items-center justify-center text-center transition sm:min-h-[220px] ${
                option.className
              } ${
                isSelected
                  ? "z-10 ring-4 ring-white/80"
                  : "opacity-90 hover:opacity-100"
              }`}
            >
              <span className="text-4xl font-serif tracking-wide sm:text-5xl">
                {option.label}
              </span>
              {isSelected && (
                <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-medium tracking-widest">
                  已选择
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Button type="button" onClick={onNext} disabled={!value}>
          下一步
        </Button>
      </div>
    </Card>
  );
}
