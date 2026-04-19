import { Info } from "lucide-react";

interface EducationalPanelProps {
  forwardingEnabled: boolean;
  stallCount: number;
  hazardCount: number;
}

export function EducationalPanel({ forwardingEnabled, stallCount, hazardCount }: EducationalPanelProps) {
  const explanation = forwardingEnabled
    ? "Forwarding is enabled, so compatible ALU results can be passed directly from later pipeline stages into EX instead of waiting for WB."
    : "Forwarding is disabled, so dependent instructions wait in ID until the producing instruction writes its result back.";

  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Info className="h-4 w-4 text-primary" />
        What is happening?
      </h3>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
        <p>
          Pipelining overlaps instruction work across IF, ID, EX, MEM, and WB so multiple instructions can be active in the CPU at once.
        </p>
        <p>
          A RAW hazard appears when a later instruction reads a register before an earlier instruction has safely produced it.
        </p>
        <p>{explanation}</p>
        <p className="rounded-lg border border-border bg-background/60 p-3 font-mono text-xs text-foreground/80">
          Hazards: {hazardCount} · Stalls: {stallCount} · Forwarding: {forwardingEnabled ? "ON" : "OFF"}
        </p>
      </div>
    </section>
  );
}
