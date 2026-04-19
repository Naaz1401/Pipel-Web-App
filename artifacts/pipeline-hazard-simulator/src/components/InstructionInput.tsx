import { Code2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";

interface InstructionInputProps {
  code: string;
  onChange: (code: string) => void;
}

export function InstructionInput({ code, onChange }: InstructionInputProps) {
  return (
    <Card className="flex h-full flex-col border-border bg-card">
      <CardHeader className="border-b border-border bg-muted/20 px-4 py-3">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-foreground/80">
          <Code2 className="h-4 w-4 text-primary" />
          Assembly Input
        </CardTitle>
      </CardHeader>
      <CardContent className="relative flex-1 p-0">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Zz4=')] opacity-50 pointer-events-none" />
        <Textarea
          value={code}
          onChange={(event) => onChange(event.target.value)}
          className="custom-scrollbar relative z-10 h-full min-h-[250px] w-full resize-none rounded-none border-0 bg-transparent p-4 font-mono text-sm leading-relaxed text-foreground focus-visible:ring-0"
          spellCheck={false}
          placeholder={"Enter assembly instructions here...\nADD R1, R2, R3\nLOAD R4, 0(R1)"}
        />
      </CardContent>
    </Card>
  );
}
