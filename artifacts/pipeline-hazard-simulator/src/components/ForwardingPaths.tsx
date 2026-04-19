import { GitBranch } from "lucide-react";
import type { DataHazard } from "@/utils/pipeline";

interface ForwardingPathsProps {
  hazards: DataHazard[];
  forwardingEnabled: boolean;
}

export function ForwardingPaths({ hazards, forwardingEnabled }: ForwardingPathsProps) {
  const forwardedHazards = hazards.filter((hazard) => hazard.resolvedByForwarding);

  if (!forwardingEnabled || forwardedHazards.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs text-emerald-100 shadow-[0_0_24px_rgba(52,211,153,0.12)]">
      <div className="mb-2 flex items-center gap-2 font-semibold">
        <GitBranch className="h-3.5 w-3.5 text-emerald-300" />
        Active Forwarding Paths
      </div>
      <div className="flex flex-wrap gap-2">
        {forwardedHazards.map((hazard, index) => (
          <span key={`${hazard.register}-${index}`} className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-2 py-1 font-mono">
            I{hazard.producerInstructionIndex + 1} → I{hazard.consumerInstructionIndex + 1} ({hazard.register})
          </span>
        ))}
      </div>
    </div>
  );
}
