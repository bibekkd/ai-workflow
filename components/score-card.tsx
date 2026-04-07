import { Card, CardContent } from "@/components/ui/card";

type ScoreCardProps = {
  title: string;
  value: number;
  description: string;
};

export function ScoreCard({ title, value, description }: ScoreCardProps) {
  const percentage = Math.max(0, Math.min(100, value * 10));
  const tone =
    value >= 8
      ? "bg-[rgba(20,52,43,0.14)] text-secondary"
      : value >= 6
        ? "bg-[rgba(199,106,45,0.14)] text-accent"
        : "bg-[rgba(142,59,46,0.14)] text-[rgb(124,50,40)]";

  return (
    <Card className="border-border/70 bg-card/88">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-semibold text-foreground">{value.toFixed(1)}</p>
          </div>
          <div className={`rounded-full px-3 py-1 text-xs font-medium ${tone}`}>
            {value >= 8 ? "Strong" : value >= 6 ? "Solid" : "Needs work"}
          </div>
        </div>
        <div className="h-2 rounded-full bg-muted/85">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent via-[var(--chart-3)] to-secondary"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <p className="text-sm leading-7 text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
