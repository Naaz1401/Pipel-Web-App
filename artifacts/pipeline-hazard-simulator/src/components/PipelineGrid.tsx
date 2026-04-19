import { PipelineSimulation } from '../lib/pipeline';
import { motion } from 'framer-motion';

interface PipelineGridProps {
  simulation: PipelineSimulation;
  currentCycle: number;
}

const STAGE_COLORS = {
  IF: 'bg-blue-500 text-white',
  ID: 'bg-purple-500 text-white',
  EX: 'bg-amber-500 text-white',
  MEM: 'bg-emerald-500 text-white',
  WB: 'bg-rose-500 text-white',
  STALL: 'bg-zinc-700 text-zinc-300 pattern-diagonal-lines pattern-zinc-600 pattern-bg-zinc-700 pattern-size-4 pattern-opacity-100',
  EMPTY: 'bg-transparent text-transparent'
};

export function PipelineGrid({ simulation, currentCycle }: PipelineGridProps) {
  const { instructions, grid, maxCycles, hazards } = simulation;

  if (instructions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground border border-dashed border-border rounded-lg">
        Enter instructions to view pipeline
      </div>
    );
  }

  // Determine number of columns to show
  const cols = Math.max(maxCycles, currentCycle + 2, 10);
  
  return (
    <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
      <div className="min-w-max">
        {/* Header Row */}
        <div className="flex mb-2">
          <div className="w-64 shrink-0 font-mono text-xs text-muted-foreground pt-2 px-2">Instruction</div>
          {Array.from({ length: cols }).map((_, c) => (
            <div 
              key={c} 
              className={`w-12 shrink-0 text-center font-mono text-xs pt-2 ${c === currentCycle ? 'text-primary font-bold' : 'text-muted-foreground'}`}
            >
              CC{c + 1}
            </div>
          ))}
        </div>

        {/* Grid Rows */}
        <div className="space-y-1 relative">
          
          {/* Active Cycle Highlight */}
          <div 
            className="absolute top-0 bottom-0 w-12 bg-primary/10 border-x border-primary/20 pointer-events-none transition-all duration-300"
            style={{ left: `calc(16rem + ${currentCycle * 3}rem)` }}
          />

          {instructions.map((inst, rowIdx) => (
            <div key={inst.id} className="flex group relative">
              <div className="w-64 shrink-0 flex items-center px-2 border-r border-border/50 bg-background z-10 group-hover:bg-muted/30 transition-colors">
                <span className="font-mono text-sm text-foreground/90 truncate mr-2 flex-1" title={inst.text}>
                  {inst.text}
                </span>
                {!inst.valid && <span className="text-destructive text-xs">ERR</span>}
              </div>
              
              <div className="flex">
                {Array.from({ length: cols }).map((_, colIdx) => {
                  const stage = colIdx < grid[rowIdx]?.length ? grid[rowIdx][colIdx] : 'EMPTY';
                  const isVisible = colIdx <= currentCycle;
                  
                  return (
                    <div key={colIdx} className="w-12 h-10 shrink-0 p-[2px]">
                      {isVisible && stage !== 'EMPTY' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`w-full h-full rounded flex items-center justify-center font-mono text-xs font-bold shadow-sm ${STAGE_COLORS[stage]}`}
                        >
                          {stage === 'STALL' ? '-' : stage}
                        </motion.div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}