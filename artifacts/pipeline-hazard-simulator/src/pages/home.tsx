import { ControlPanel } from '@/components/ControlPanel';
import { EducationalPanel } from '@/components/EducationalPanel';
import { HazardVisualizer } from '@/components/HazardVisualizer';
import { InstructionInput } from '@/components/InstructionInput';
import { PipelineGrid } from '@/components/PipelineGrid';
import { useSimulator } from '@/hooks/use-simulator';
import { Cpu } from 'lucide-react';

export default function Home() {
  const simulator = useSimulator();

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-background text-foreground selection:bg-primary/30">
      <header className="sticky top-0 z-50 border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/20 bg-primary/10">
            <Cpu className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-foreground/90">Pipeline Hazard Simulator</h1>
          <div className="ml-auto flex items-center gap-2">
            <span className="rounded border border-border bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">5-Stage MIPS</span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        <aside className="flex flex-col gap-6 lg:col-span-4">
          <div className="h-[350px]">
            <InstructionInput code={simulator.code} onChange={simulator.setCode} />
          </div>

          <HazardVisualizer hazards={simulator.simulation.hazards} />
          <EducationalPanel
            forwardingEnabled={simulator.forwarding}
            stallCount={simulator.simulation.stalls}
            hazardCount={simulator.simulation.hazards.length}
          />
        </aside>

        <section className="flex flex-col gap-6 lg:col-span-8">
          <ControlPanel
            isPlaying={simulator.isPlaying}
            currentCycle={simulator.currentCycle}
            maxCycles={simulator.simulation.maxCycles}
            speedMs={simulator.speedMs}
            forwarding={simulator.forwarding}
            onTogglePlay={simulator.togglePlay}
            onStepForward={simulator.stepForward}
            onStepBack={simulator.stepBack}
            onReset={simulator.reset}
            onSpeedChange={simulator.setSpeedMs}
            onForwardingChange={simulator.setForwarding}
            cpi={simulator.simulation.cpi}
            stalls={simulator.simulation.stalls}
          />

          <div className="relative flex flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="relative z-10 mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">Pipeline Execution Timeline</h2>
              <div className="flex gap-3 font-mono text-[10px]">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-blue-500" /> IF</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-purple-500" /> ID</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-amber-500" /> EX</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-500" /> MEM</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-rose-500" /> WB</span>
              </div>
            </div>

            <div className="relative z-10 flex-1 overflow-hidden rounded-lg border border-border bg-background">
              <PipelineGrid simulation={simulator.simulation} currentCycle={simulator.currentCycle} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
