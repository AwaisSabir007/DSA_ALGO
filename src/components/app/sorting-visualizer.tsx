'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { AlgorithmStep } from '@/lib/algorithms/types';

interface SortingVisualizerProps {
  step: AlgorithmStep;
}

export function SortingVisualizer({ step }: SortingVisualizerProps) {
  const array = step.state.array as number[] || [];
  const { comparing = [], swapping = [], sorted = [], min = [] } = step.highlight;
  const maxValue = Math.max(...array, 1);

  return (
    <div className="w-full h-full flex items-end justify-center gap-1 p-4 bg-muted/30 rounded-lg border">
      {array.map((value, index) => {
        const height = (value / maxValue) * 90; // Adjust max height to make space for label
        const isComparing = comparing.includes(index);
        const isSwapping = swapping.includes(index);
        const isSorted = sorted.includes(index);
        const isMin = min.includes(index);

        return (
          <div key={index} className="flex-1 flex flex-col items-center justify-end gap-1 h-full relative">
            {isMin && (
              <div className="absolute -top-5 text-xs font-bold text-primary animate-bounce">MIN</div>
            )}
            <div
              className={cn(
                'w-full rounded-t-sm transition-all duration-300 ease-in-out',
                isSorted ? 'bg-primary/70' :
                isSwapping ? 'bg-destructive' :
                isComparing ? 'bg-accent-foreground/50' :
                'bg-secondary'
              )}
              style={{ height: `${height}%` }}
            />
            <span className="text-xs text-foreground font-mono">{value}</span>
          </div>
        );
      })}
    </div>
  );
}
