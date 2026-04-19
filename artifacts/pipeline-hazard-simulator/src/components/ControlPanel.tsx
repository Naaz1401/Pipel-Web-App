import { Play, Pause, SkipForward, SkipBack, RotateCcw, FastForward, Settings2 } from 'lucide-react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Label } from './ui/label';

interface ControlPanelProps {
  isPlaying: boolean;
  currentCycle: number;
  maxCycles: number;
  speedMs: number;
  forwarding: boolean;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onForwardingChange: (enabled: boolean) => void;
  cpi: number;
  stalls: number;
}

export function ControlPanel({
  isPlaying,
  currentCycle,
  maxCycles,
  speedMs,
  forwarding,
  onTogglePlay,
  onStepForward,
  onStepBack,
  onReset,
  onSpeedChange,
  onForwardingChange,
  cpi,
  stalls
}: ControlPanelProps) {
  return (
    <div className="flex flex-col gap-4 p-4 bg-card rounded-xl border border-border shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={onReset} title="Reset">
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={onStepBack} disabled={currentCycle === 0} title="Step Back">
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button variant={isPlaying ? "destructive" : "default"} size="icon" onClick={onTogglePlay} className="w-12">
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          <Button variant="outline" size="icon" onClick={onStepForward} title="Step Forward">
            <SkipForward className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center ml-4 gap-2 text-sm text-muted-foreground">
            <FastForward className="h-4 w-4" />
            <select 
              className="bg-transparent border-none outline-none cursor-pointer focus:ring-0"
              value={speedMs}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
            >
              <option value={2000}>0.5x</option>
              <option value={1000}>1x</option>
              <option value={500}>2x</option>
              <option value={200}>5x</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-md border border-border/50">
            <Settings2 className="h-4 w-4 text-primary" />
            <Label htmlFor="forwarding-mode" className="text-sm font-medium cursor-pointer">Data Forwarding</Label>
            <Switch 
              id="forwarding-mode" 
              checked={forwarding}
              onCheckedChange={onForwardingChange}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mt-2">
        <StatCard label="Current Cycle" value={currentCycle.toString()} />
        <StatCard label="Total Cycles" value={maxCycles.toString()} />
        <StatCard label="Total Stalls" value={stalls.toString()} highlight={stalls > 0} />
        <StatCard label="CPI" value={cpi.toFixed(2)} />
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className={`px-4 py-3 rounded-lg border ${highlight ? 'bg-destructive/10 border-destructive/20' : 'bg-background/50 border-border'} flex flex-col`}>
      <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
      <span className={`text-xl font-mono font-bold mt-1 ${highlight ? 'text-destructive-foreground' : 'text-foreground'}`}>{value}</span>
    </div>
  );
}