import { AlertTriangle } from "lucide-react";
import type { DataHazard } from "@/utils/pipeline";

interface HazardVisualizerProps {
  hazards: DataHazard[];
}

export function HazardVisualizer({ hazards }: HazardVisualizerProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        Detected Hazards
      </h3>

      {hazards.length === 0 ? (
        <p className="text-sm text-muted-foreground">No RAW data hazards detected for this instruction stream.</p>
      ) : (
        <div className="custom-scrollbar max-h-40 space-y-2 overflow-y-auto pr-2">
          {hazards.map((hazard, index) => (
            <article key={`${hazard.producerInstructionIndex}-${hazard.consumerInstructionIndex}-${hazard.register}-${index}`} className="flex flex-col gap-1 rounded border border-border bg-muted/50 p-2 text-xs">
              <div className="font-mono text-foreground/80">
                Inst {hazard.producerInstructionIndex + 1} &rarr; Inst {hazard.consumerInstructionIndex + 1}
                <span className="ml-1 text-primary">{hazard.register}</span>
              </div>
              <div className={hazard.resolvedByForwarding ? "text-emerald-400" : "text-destructive-foreground"}>
                {hazard.resolvedByForwarding ? "Resolved via forwarding path" : `Stalls inserted: ${hazard.stallCycles} cycle${hazard.stallCycles === 1 ? "" : "s"}`}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
