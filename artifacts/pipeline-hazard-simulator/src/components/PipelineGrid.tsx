import { motion } from 'framer-motion';
import { ForwardingPaths } from './ForwardingPaths';
import type { PipelineSimulation, PipelineStage } from '../utils/pipeline';

interface PipelineGridProps {
  simulation: PipelineSimulation;
  currentCycle: number;
}

const STAGE_COLORS: Record<PipelineStage, string> = {
  IF: 'bg-blue-500 text-white',
  ID: 'bg-purple-500 text-white',
  EX: 'bg-amber-500 text-white',
  MEM: 'bg-emerald-500 text-white',
  WB: 'bg-rose-500 text-white',
  STALL: 'bg-zinc-700 text-zinc-300 border border-zinc-500/40',
  EMPTY: 'bg-transparent text-transparent'
};

export function PipelineGrid({ simulation, currentCycle }: PipelineGridProps) {
  const { instructions, timeline, maxCycles, hazards } = simulation;
  const forwardingEnabled = hazards.some((hazard) => hazard.resolvedByForwarding);

  if (instructions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
        Enter instructions to view pipeline
      </div>
    );
  }

  const visibleColumnCount = Math.max(maxCycles, currentCycle + 2, 10);

  return (
    <div className="custom-scrollbar w-full overflow-x-auto pb-4">
      <div className="min-w-max">
        <div className="mb-2 flex">
          <div className="w-64 shrink-0 px-2 pt-2 font-mono text-xs text-muted-foreground">Instruction</div>
          {Array.from({ length: visibleColumnCount }).map((_, cycleIndex) => (
            <div
              key={cycleIndex}
              className={`w-12 shrink-0 pt-2 text-center font-mono text-xs ${cycleIndex === currentCycle ? 'font-bold text-primary' : 'text-muted-foreground'}`}
            >
              CC{cycleIndex + 1}
            </div>
          ))}
        </div>

        <div className="relative space-y-1">
          <div
            className="pointer-events-none absolute bottom-0 top-0 w-12 border-x border-primary/20 bg-primary/10 transition-all duration-300"
            style={{ left: `calc(16rem + ${currentCycle * 3}rem)` }}
          />

          {instructions.map((instruction, rowIndex) => (
            <div key={instruction.id} className="group relative flex">
              <div className="z-10 flex w-64 shrink-0 items-center border-r border-border/50 bg-background px-2 transition-colors group-hover:bg-muted/30">
                <span className="mr-2 flex-1 truncate font-mono text-sm text-foreground/90" title={instruction.text}>
                  {instruction.text}
                </span>
                {!instruction.isValid && <span className="text-xs text-destructive">ERR</span>}
              </div>

              <div className="flex">
                {Array.from({ length: visibleColumnCount }).map((_, cycleIndex) => {
                  const stage = cycleIndex < timeline[rowIndex]?.length ? timeline[rowIndex][cycleIndex] : 'EMPTY';
                  const shouldShowStage = cycleIndex <= currentCycle;

                  return (
                    <div key={cycleIndex} className="h-10 w-12 shrink-0 p-[2px]">
                      {shouldShowStage && stage !== 'EMPTY' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8, y: 4 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          className={`flex h-full w-full items-center justify-center rounded font-mono text-xs font-bold shadow-sm ${STAGE_COLORS[stage]}`}
                          title={stage === 'STALL' ? 'Bubble inserted while the instruction waits for safe operand data' : `${stage} pipeline stage`}
                        >
                          {stage === 'STALL' ? 'BUB' : stage}
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <ForwardingPaths hazards={hazards} forwardingEnabled={forwardingEnabled} />
        </div>
      </div>
    </div>
  );
}
