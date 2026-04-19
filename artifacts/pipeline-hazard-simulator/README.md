# Pipeline Hazard Simulator

Pipeline Hazard Simulator is a modern interactive web application for visualizing how CPU instructions move through a classic five-stage pipeline. It helps students understand instruction overlap, RAW data hazards, stalls, bubbles, and data forwarding through an animated timeline.

## Features

- **5-stage pipeline visualization**: IF, ID, EX, MEM, and WB stages are shown across clock cycles.
- **Assembly-like instruction input**: Supports common examples such as `LOAD`, `STORE`, `ADD`, `SUB`, and immediate-style arithmetic.
- **RAW hazard detection**: Automatically detects read-after-write dependencies between instructions and identifies the register involved.
- **Stalls and bubbles**: Inserts visible pipeline bubbles when forwarding is disabled and a dependent instruction must wait.
- **Data forwarding mode**: Toggle forwarding on to reduce stalls and display active forwarding paths.
- **Clock controls**: Play, pause, step forward, step backward, reset, and animation speed controls.
- **Performance metrics**: Displays total cycles, total stalls, and CPI.
- **Educational explanation panel**: Dynamically explains hazards, stalls, and forwarding behavior.
- **Dark theme interface**: Built with consistent Tailwind CSS styling for a polished technical learning experience.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Radix UI primitives
- Lucide React icons

## Project Structure

```text
src/
  components/
    ControlPanel.tsx
    EducationalPanel.tsx
    ForwardingPaths.tsx
    HazardVisualizer.tsx
    InstructionInput.tsx
    PipelineGrid.tsx
    ui/
  hooks/
    use-simulator.ts
  pages/
    home.tsx
    not-found.tsx
  styles/
    global.css
  utils/
    pipeline.ts
  App.tsx
  main.tsx
public/
package.json
vite.config.ts
```

## Setup Instructions

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Or use the start alias:

```bash
npm start
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Screenshots

Add screenshots here after capturing the running app.

```text
/screenshots/pipeline-grid.png
/screenshots/forwarding-enabled.png
/screenshots/hazard-detection.png
```

## How the Simulation Works

The simulator parses each non-comment assembly line into an instruction object with an opcode, destination register, and source registers. Each valid instruction is then scheduled through the IF, ID, EX, MEM, and WB stages.

When a later instruction reads a register produced by an earlier instruction, the simulator records a RAW hazard. Without forwarding, the consumer waits until the producer reaches WB. With forwarding enabled, ALU results can be routed from EX/MEM stages into the consumer's EX stage, reducing or eliminating stalls.

## Deployment

This project is compatible with static hosting platforms such as Vercel and Netlify.

Recommended build settings:

- **Build command**: `npm run build`
- **Output directory**: `dist/public`

## Future Improvements

- Add more instruction formats and branch instructions.
- Add optional structural hazard simulation.
- Add exportable timing diagrams for assignments and lecture notes.
- Add side-by-side comparisons for forwarding on vs. forwarding off.
- Add unit tests for instruction parsing and scheduling behavior.
