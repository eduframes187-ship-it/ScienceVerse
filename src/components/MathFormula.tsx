import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cn } from '../utils/cn';

interface MathFormulaProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathFormula({ tex, displayMode = false, className }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return '';
    }
  }, [tex, displayMode]);

  if (!html) {
    return <code className={cn('font-mono text-xs', className)}>{tex}</code>;
  }

  return (
    <span
      className={cn(displayMode ? 'block overflow-x-auto py-1' : 'inline-block', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
