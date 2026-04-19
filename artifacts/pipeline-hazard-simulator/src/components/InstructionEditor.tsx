import { Textarea } from './ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Code2 } from 'lucide-react';

interface InstructionEditorProps {
  code: string;
  onChange: (code: string) => void;
}

export function InstructionEditor({ code, onChange }: InstructionEditorProps) {
  return (
    <Card className="h-full flex flex-col border-border bg-card">
      <CardHeader className="py-3 px-4 border-b border-border bg-muted/20">
        <CardTitle className="text-sm font-medium flex items-center gap-2 text-foreground/80">
          <Code2 className="h-4 w-4 text-primary" />
          Assembly Input
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 relative">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50 pointer-events-none"></div>
        <Textarea 
          value={code}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full min-h-[250px] resize-none border-0 focus-visible:ring-0 rounded-none bg-transparent font-mono text-sm leading-relaxed p-4 z-10 relative custom-scrollbar text-foreground"
          spellCheck={false}
          placeholder="Enter assembly instructions here...&#10;ADD R1, R2, R3&#10;LOAD R4, 0(R1)"
        />
      </CardContent>
    </Card>
  );
}