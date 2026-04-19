export type Stage = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'STALL' | 'EMPTY';

export interface Instruction {
  id: string;
  text: string;
  opcode: string;
  dest: string | null;
  src1: string | null;
  src2: string | null;
  valid: boolean;
  error?: string;
  lineIndex: number;
}

export interface Hazard {
  type: 'RAW';
  fromInstIndex: number;
  toInstIndex: number;
  register: string;
  resolvedByForwarding: boolean;
  stallCycles: number;
}

export interface PipelineSimulation {
  instructions: Instruction[];
  grid: Stage[][]; // grid[instructionIndex][cycle]
  maxCycles: number;
  cpi: number;
  hazards: Hazard[];
  stalls: number;
}

const parseRegister = (reg: string) => reg.replace(/,/g, '').trim().toUpperCase();

export const parseInstructions = (code: string): Instruction[] => {
  const lines = code.split('\n');
  const instructions: Instruction[] = [];
  
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('#')) return;

    const parts = trimmed.split(/[\s,]+/).filter(Boolean);
    const opcode = parts[0]?.toUpperCase() || '';
    
    let dest: string | null = null;
    let src1: string | null = null;
    let src2: string | null = null;
    let valid = true;
    let error: string | undefined = undefined;

    if (['ADD', 'SUB', 'AND', 'OR', 'XOR'].includes(opcode)) {
      if (parts.length >= 4) {
        dest = parseRegister(parts[1]);
        src1 = parseRegister(parts[2]);
        src2 = parseRegister(parts[3]);
      } else { valid = false; }
    } else if (['ADDI', 'SUBI', 'ANDI', 'ORI'].includes(opcode)) {
      if (parts.length >= 4) {
        dest = parseRegister(parts[1]);
        src1 = parseRegister(parts[2]);
      } else { valid = false; }
    } else if (['LOAD', 'LW'].includes(opcode)) {
      if (parts.length >= 3) {
        dest = parseRegister(parts[1]);
        const match = parts[2].match(/(?:[-0-9]*)\((R\d+)\)/i);
        if (match) {
          src1 = parseRegister(match[1]);
        } else {
          src1 = parseRegister(parts[2]);
        }
      } else { valid = false; }
    } else if (['STORE', 'SW'].includes(opcode)) {
      if (parts.length >= 3) {
        src1 = parseRegister(parts[1]);
        const match = parts[2].match(/(?:[-0-9]*)\((R\d+)\)/i);
        if (match) {
          src2 = parseRegister(match[1]);
        } else {
          src2 = parseRegister(parts[2]);
        }
      } else { valid = false; }
    } else {
      valid = false;
      error = `Unknown opcode: ${opcode}`;
    }

    if (!valid && !error) {
      error = "Invalid syntax";
    }

    instructions.push({
      id: `inst-${idx}`,
      text: trimmed,
      opcode,
      dest,
      src1,
      src2,
      valid,
      error,
      lineIndex: idx
    });
  });

  return instructions;
};

export const simulatePipeline = (instructions: Instruction[], forwarding: boolean): PipelineSimulation => {
  const grid: Stage[][] = instructions.map(() => []);
  const hazards: Hazard[] = [];
  let totalStalls = 0;
  
  if (instructions.length === 0) {
    return { instructions, grid, maxCycles: 0, cpi: 0, hazards: [], stalls: 0 };
  }

  // Map to track when registers are written and by which instruction
  // For each register: { cycleProduced: number, instIndex: number, isLoad: boolean }
  const regStatus = new Map<string, { cycleProduced: number; instIndex: number, isLoad: boolean }>();

  // Helper to determine the cycle an instruction enters a specific stage
  const getStageCycle = (instIdx: number, stage: Stage) => grid[instIdx].indexOf(stage);

  for (let i = 0; i < instructions.length; i++) {
    const inst = instructions[i];
    if (!inst.valid) continue;

    // Default IF cycle is cycle i (0-indexed) unless pushed back by previous stalls
    let ifCycle = i;
    if (i > 0) {
      const prevIf = grid[i-1].indexOf('IF');
      ifCycle = Math.max(ifCycle, prevIf + 1);
    }

    let requiredIdCycle = ifCycle + 1;
    let requiredExCycle = requiredIdCycle + 1;
    
    let stallsToApply = 0;
    
    const checkDependency = (srcReg: string | null) => {
      if (!srcReg || srcReg === 'R0') return;
      const status = regStatus.get(srcReg);
      
      if (status) {
        let stallNeeded = 0;
        let resolved = false;

        // Without forwarding, EX stage of current needs WB stage of previous to be COMPLETED.
        // That means EX can happen at WB_cycle + 1. 
        // With forwarding:
        // EX-to-EX: EX can happen at EX_cycle + 1 (which is MEM cycle)
        // MEM-to-EX: EX can happen at MEM_cycle + 1 (which is WB cycle)
        
        // Let's compute based on EX cycle requirement
        let prevExCycle = getStageCycle(status.instIndex, 'EX');
        let prevMemCycle = getStageCycle(status.instIndex, 'MEM');
        let prevWbCycle = getStageCycle(status.instIndex, 'WB');

        let earliestExCycle = prevWbCycle + 1; // Default no forwarding

        if (forwarding) {
          if (status.isLoad) {
            // Load-use: Needs result at end of MEM.
            earliestExCycle = prevMemCycle + 1; 
            resolved = false; // still a stall
          } else {
            // ALU-use: Needs result at end of EX.
            earliestExCycle = prevExCycle + 1;
            resolved = true;
          }
        }

        // Current EX is scheduled for `requiredExCycle`.
        // If we can't meet it, we need stalls before EX (i.e. in ID)
        if (requiredExCycle < earliestExCycle) {
          const currentStalls = earliestExCycle - requiredExCycle;
          if (currentStalls > stallsToApply) {
            stallsToApply = currentStalls;
          }
        }

        // Record hazard for visualization
        hazards.push({
          type: 'RAW',
          fromInstIndex: status.instIndex,
          toInstIndex: i,
          register: srcReg,
          resolvedByForwarding: forwarding && !status.isLoad,
          stallCycles: forwarding ? (status.isLoad ? 1 : 0) : 2 // Approximation
        });
      }
    };

    checkDependency(inst.src1);
    checkDependency(inst.src2);

    // Apply spaces before IF
    for (let c = 0; c < ifCycle; c++) grid[i].push('EMPTY');
    
    grid[i].push('IF');
    
    // We might have structural stalls if previous instruction is stalled in ID
    // So ID cycle must be at least previous ID + 1 (or something like that)
    let idCycle = ifCycle + 1;
    if (i > 0) {
      const prevIdCycles = grid[i-1].map((s, idx) => s === 'ID' || s === 'STALL' ? idx : -1).filter(idx => idx !== -1);
      const lastPrevId = prevIdCycles.length > 0 ? Math.max(...prevIdCycles) : -1;
      if (lastPrevId >= idCycle) {
        // we must stall in IF? Actually simple pipelines just stall ID and push IF back.
        // Let's just stall ID
        const structuralStalls = lastPrevId - idCycle + 1;
        for (let s = 0; s < structuralStalls; s++) {
          grid[i].push('STALL'); // Stalling before entering ID
        }
        idCycle += structuralStalls;
      }
    }

    grid[i].push('ID');
    
    for (let s = 0; s < stallsToApply; s++) {
      grid[i].push('STALL');
    }
    
    totalStalls += stallsToApply;
    
    grid[i].push('EX');
    grid[i].push('MEM');
    grid[i].push('WB');

    // Record dest
    if (inst.dest && inst.dest !== 'R0') {
      regStatus.set(inst.dest, {
        cycleProduced: grid[i].indexOf('WB'), // The cycle the value is officially in register
        instIndex: i,
        isLoad: inst.opcode === 'LOAD' || inst.opcode === 'LW'
      });
    }
  }

  let maxCycles = 0;
  grid.forEach(row => { if (row.length > maxCycles) maxCycles = row.length; });
  grid.forEach(row => { while (row.length < maxCycles) row.push('EMPTY'); });

  const cpi = maxCycles / (instructions.length || 1);

  return { instructions, grid, maxCycles, cpi, hazards, stalls: totalStalls };
};