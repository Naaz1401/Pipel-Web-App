import { useState, useEffect, useMemo, useCallback } from 'react';
import { parseInstructions, simulatePipeline, type PipelineSimulation } from '../utils/pipeline';

const DEFAULT_CODE = `; Example Code
LOAD R1, 0(R2)
ADD R3, R1, R4
SUB R5, R6, R3
STORE R5, 4(R2)
`;

export function useSimulator() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [forwarding, setForwarding] = useState(false);
  const [currentCycle, setCurrentCycle] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1000);

  const simulation = useMemo<PipelineSimulation>(() => {
    const insts = parseInstructions(code);
    return simulatePipeline(insts, forwarding);
  }, [code, forwarding]);

  useEffect(() => {
    let timer: number;
    if (isPlaying && currentCycle < simulation.maxCycles + 2) { // pad a bit at end
      timer = window.setTimeout(() => {
        setCurrentCycle(prev => prev + 1);
      }, speedMs);
    } else if (isPlaying && currentCycle >= simulation.maxCycles + 2) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentCycle, speedMs, simulation.maxCycles]);

  const reset = useCallback(() => {
    setCurrentCycle(0);
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (currentCycle >= simulation.maxCycles + 2) {
      setCurrentCycle(0);
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, currentCycle, simulation.maxCycles]);

  const stepForward = useCallback(() => {
    setCurrentCycle(prev => Math.min(prev + 1, simulation.maxCycles + 2));
    setIsPlaying(false);
  }, [simulation.maxCycles]);
  
  const stepBack = useCallback(() => {
    setCurrentCycle(prev => Math.max(prev - 1, 0));
    setIsPlaying(false);
  }, []);

  return {
    code,
    setCode,
    forwarding,
    setForwarding,
    currentCycle,
    isPlaying,
    speedMs,
    setSpeedMs,
    simulation,
    reset,
    togglePlay,
    stepForward,
    stepBack,
  };
}