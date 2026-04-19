export type PipelineStage = "IF" | "ID" | "EX" | "MEM" | "WB" | "STALL" | "EMPTY";

export interface Instruction {
  id: string;
  text: string;
  opcode: string;
  destination: string | null;
  sourceA: string | null;
  sourceB: string | null;
  isValid: boolean;
  error?: string;
  lineIndex: number;
}

export interface DataHazard {
  type: "RAW";
  producerInstructionIndex: number;
  consumerInstructionIndex: number;
  register: string;
  resolvedByForwarding: boolean;
  stallCycles: number;
}

export interface PipelineSimulation {
  instructions: Instruction[];
  timeline: PipelineStage[][];
  maxCycles: number;
  cpi: number;
  hazards: DataHazard[];
  stalls: number;
}

const PIPELINE_SEQUENCE: PipelineStage[] = ["IF", "ID", "EX", "MEM", "WB"];
const REGISTER_ZERO = "R0";

const normalizeRegister = (registerName: string) => registerName.replace(/,/g, "").trim().toUpperCase();

const parseMemoryOperandBaseRegister = (operand: string) => {
  const memoryOperand = operand.match(/(?:[-0-9]*)\((R\d+)\)/i);
  return memoryOperand ? normalizeRegister(memoryOperand[1]) : normalizeRegister(operand);
};

export const parseInstructions = (sourceCode: string): Instruction[] => {
  return sourceCode
    .split("\n")
    .map((line, lineIndex) => ({ line, lineIndex }))
    .filter(({ line }) => {
      const trimmedLine = line.trim();
      return trimmedLine.length > 0 && !trimmedLine.startsWith(";") && !trimmedLine.startsWith("#");
    })
    .map(({ line, lineIndex }) => {
      const instructionText = line.trim();
      const tokens = instructionText.split(/[\s,]+/).filter(Boolean);
      const opcode = tokens[0]?.toUpperCase() ?? "";

      let destination: string | null = null;
      let sourceA: string | null = null;
      let sourceB: string | null = null;
      let isValid = true;
      let error: string | undefined;

      if (["ADD", "SUB", "AND", "OR", "XOR"].includes(opcode)) {
        if (tokens.length >= 4) {
          destination = normalizeRegister(tokens[1]);
          sourceA = normalizeRegister(tokens[2]);
          sourceB = normalizeRegister(tokens[3]);
        } else {
          isValid = false;
        }
      } else if (["ADDI", "SUBI", "ANDI", "ORI"].includes(opcode)) {
        if (tokens.length >= 4) {
          destination = normalizeRegister(tokens[1]);
          sourceA = normalizeRegister(tokens[2]);
        } else {
          isValid = false;
        }
      } else if (["LOAD", "LW"].includes(opcode)) {
        if (tokens.length >= 3) {
          destination = normalizeRegister(tokens[1]);
          sourceA = parseMemoryOperandBaseRegister(tokens[2]);
        } else {
          isValid = false;
        }
      } else if (["STORE", "SW"].includes(opcode)) {
        if (tokens.length >= 3) {
          sourceA = normalizeRegister(tokens[1]);
          sourceB = parseMemoryOperandBaseRegister(tokens[2]);
        } else {
          isValid = false;
        }
      } else {
        isValid = false;
        error = `Unknown opcode: ${opcode}`;
      }

      return {
        id: `instruction-${lineIndex}`,
        text: instructionText,
        opcode,
        destination,
        sourceA,
        sourceB,
        isValid,
        error: error ?? (isValid ? undefined : "Invalid instruction syntax"),
        lineIndex,
      };
    });
};

interface RegisterAvailability {
  producerInstructionIndex: number;
  exCycle: number;
  memCycle: number;
  wbCycle: number;
  isLoadInstruction: boolean;
}

export const simulatePipeline = (instructions: Instruction[], forwardingEnabled: boolean): PipelineSimulation => {
  const timeline: PipelineStage[][] = instructions.map(() => []);
  const hazards: DataHazard[] = [];
  const registerAvailability = new Map<string, RegisterAvailability>();
  let totalStalls = 0;

  if (instructions.length === 0) {
    return { instructions, timeline, maxCycles: 0, cpi: 0, hazards: [], stalls: 0 };
  }

  for (let instructionIndex = 0; instructionIndex < instructions.length; instructionIndex += 1) {
    const instruction = instructions[instructionIndex];

    if (!instruction.isValid) {
      continue;
    }

    // A classic 5-stage pipeline starts one instruction per cycle.
    // IF is the starting point, then the instruction advances through ID, EX, MEM, and WB.
    let fetchCycle = instructionIndex;

    if (instructionIndex > 0) {
      const previousFetchCycle = timeline[instructionIndex - 1].indexOf("IF");
      fetchCycle = Math.max(fetchCycle, previousFetchCycle + 1);
    }

    let decodeCycle = fetchCycle + 1;
    let executeCycle = decodeCycle + 1;
    let stallsRequiredForData = 0;

    const checkRawHazard = (sourceRegister: string | null) => {
      if (!sourceRegister || sourceRegister === REGISTER_ZERO) {
        return;
      }

      const producer = registerAvailability.get(sourceRegister);

      if (!producer) {
        return;
      }

      // RAW hazard detection: if this source register was produced by an earlier
      // instruction, the consumer cannot safely execute until the data is available.
      let earliestSafeExecuteCycle = producer.wbCycle + 1;
      let resolvedByForwarding = false;

      if (forwardingEnabled) {
        // Forwarding bypasses the register file by routing a produced value
        // from EX/MEM directly into the dependent instruction's EX stage.
        if (producer.isLoadInstruction) {
          earliestSafeExecuteCycle = producer.memCycle + 1;
        } else {
          earliestSafeExecuteCycle = producer.exCycle + 1;
          resolvedByForwarding = true;
        }
      }

      // Stalls are inserted as bubbles between ID and EX so the instruction waits
      // without corrupting operand timing.
      const requiredStallCycles = Math.max(0, earliestSafeExecuteCycle - executeCycle);
      stallsRequiredForData = Math.max(stallsRequiredForData, requiredStallCycles);

      hazards.push({
        type: "RAW",
        producerInstructionIndex: producer.producerInstructionIndex,
        consumerInstructionIndex: instructionIndex,
        register: sourceRegister,
        resolvedByForwarding,
        stallCycles: requiredStallCycles,
      });
    };

    checkRawHazard(instruction.sourceA);
    checkRawHazard(instruction.sourceB);

    for (let cycle = 0; cycle < fetchCycle; cycle += 1) {
      timeline[instructionIndex].push("EMPTY");
    }

    timeline[instructionIndex].push("IF");

    if (instructionIndex > 0) {
      const previousDecodeLikeCycles = timeline[instructionIndex - 1]
        .map((stage, cycle) => (stage === "ID" || stage === "STALL" ? cycle : -1))
        .filter((cycle) => cycle !== -1);
      const lastPreviousDecodeCycle = previousDecodeLikeCycles.length > 0 ? Math.max(...previousDecodeLikeCycles) : -1;

      if (lastPreviousDecodeCycle >= decodeCycle) {
        const structuralDelay = lastPreviousDecodeCycle - decodeCycle + 1;

        for (let stallIndex = 0; stallIndex < structuralDelay; stallIndex += 1) {
          timeline[instructionIndex].push("STALL");
        }

        decodeCycle += structuralDelay;
        executeCycle += structuralDelay;
      }
    }

    timeline[instructionIndex].push("ID");

    for (let stallIndex = 0; stallIndex < stallsRequiredForData; stallIndex += 1) {
      timeline[instructionIndex].push("STALL");
    }

    totalStalls += stallsRequiredForData;

    PIPELINE_SEQUENCE.slice(2).forEach((stage) => timeline[instructionIndex].push(stage));

    if (instruction.destination && instruction.destination !== REGISTER_ZERO) {
      const exCycle = timeline[instructionIndex].indexOf("EX");
      const memCycle = timeline[instructionIndex].indexOf("MEM");
      const wbCycle = timeline[instructionIndex].indexOf("WB");

      registerAvailability.set(instruction.destination, {
        producerInstructionIndex: instructionIndex,
        exCycle,
        memCycle,
        wbCycle,
        isLoadInstruction: instruction.opcode === "LOAD" || instruction.opcode === "LW",
      });
    }
  }

  const maxCycles = Math.max(...timeline.map((row) => row.length), 0);

  timeline.forEach((row) => {
    while (row.length < maxCycles) {
      row.push("EMPTY");
    }
  });

  return {
    instructions,
    timeline,
    maxCycles,
    cpi: instructions.length > 0 ? maxCycles / instructions.length : 0,
    hazards,
    stalls: totalStalls,
  };
};
