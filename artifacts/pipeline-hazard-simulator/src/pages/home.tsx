import { useSimulator } from '@/hooks/use-simulator';
import { PipelineGrid } from '@/components/PipelineGrid';
import { ControlPanel } from '@/components/ControlPanel';
import { InstructionEditor } from '@/components/InstructionEditor';
import { Cpu, AlertTriangle, Info } from 'lucide-react';

export default function Home() {
  const sim = useSimulator();

  return (
    <div className="min-h-[100dvh] w-full bg-background text-foreground flex flex-col font-sans selection:bg-primary/30">
      
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-3">
          <div className="h-8 w-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Cpu className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-foreground/90">
            Pipeline Hazard Simulator
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground border border-border">5-Stage MIPS</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Editor & Info */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="h-[350px]">
            <InstructionEditor code={sim.code} onChange={sim.setCode} />
          </div>
          
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Detected Hazards
            </h3>
            {sim.simulation.hazards.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data hazards detected.</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                {sim.simulation.hazards.map((h, i) => (
                  <div key={i} className="text-xs p-2 rounded bg-muted/50 border border-border flex flex-col gap-1">
                    <div className="font-mono text-foreground/80">
                      Inst {h.fromInstIndex + 1} &rarr; Inst {h.toInstIndex + 1} <span className="text-primary ml-1">{h.register}</span>
                    </div>
                    <div className={`${h.resolvedByForwarding ? 'text-emerald-400' : 'text-destructive-foreground'} opacity-90`}>
                      {h.resolvedByForwarding ? 'Resolved via Forwarding' : `Stalls: ${h.stallCycles} cycles`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Visualization */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <ControlPanel 
            isPlaying={sim.isPlaying}
            currentCycle={sim.currentCycle}
            maxCycles={sim.simulation.maxCycles}
            speedMs={sim.speedMs}
            forwarding={sim.forwarding}
            onTogglePlay={sim.togglePlay}
            onStepForward={sim.stepForward}
            onStepBack={sim.stepBack}
            onReset={sim.reset}
            onSpeedChange={sim.setSpeedMs}
            onForwardingChange={sim.setForwarding}
            cpi={sim.simulation.cpi}
            stalls={sim.simulation.stalls}
          />
          
          <div className="flex-1 bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col relative overflow-hidden">
            {/* Background grid pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-4 relative z-10">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                Pipeline Execution Timeline
              </h2>
              <div className="flex gap-3 text-[10px] font-mono">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500"></span> IF</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-purple-500"></span> ID</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500"></span> EX</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500"></span> MEM</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-rose-500"></span> WB</span>
              </div>
            </div>
            
            <div className="flex-1 relative z-10 border border-border rounded-lg bg-background overflow-hidden">
              <PipelineGrid simulation={sim.simulation} currentCycle={sim.currentCycle} />
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}