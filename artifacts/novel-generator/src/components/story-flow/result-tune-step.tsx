import { Button, Card, Textarea } from "@/components/literary-ui";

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
    <Card className="space-y-8 p-5 sm:p-7">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
          Step Four
        </p>
        <h2 className="text-3xl font-serif">Review the generated draft</h2>
        <p className="text-sm text-muted-foreground">
          The result area is now framed like a manuscript panel, while revision
          input stays wired exactly the same.
        </p>
      </div>

      <div className="rounded-[1.6rem] border border-border/70 bg-background/55 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
              Generated Draft
            </p>
            <p className="mt-2 font-serif text-xl text-foreground">Output</p>
          </div>
        </div>
        <div className="min-h-[240px] whitespace-pre-wrap rounded-[1.25rem] bg-card px-5 py-5 leading-8 text-foreground/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          {result || "No result yet"}
        </div>
      </div>

      <div className="space-y-4 rounded-[1.6rem] border border-border/70 bg-background/45 p-4 sm:p-5">
        <label className="block text-sm text-muted-foreground">
          Revision Direction
        </label>
        <Textarea
          value={revisionInstruction}
          onChange={(event) => onRevisionChange(event.target.value)}
          className="min-h-[120px] bg-card/65"
          placeholder="For example: more restrained, colder, or less plot movement."
        />
      </div>

      <div className="flex justify-between pt-2">
        <Button type="button" variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button type="button" disabled>
          Revision Pending
        </Button>
      </div>
    </Card>
  );
}
