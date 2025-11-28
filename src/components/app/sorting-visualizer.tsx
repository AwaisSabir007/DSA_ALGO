'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { AlgorithmStep } from '@/lib/algorithms/types';

interface SortingVisualizerProps {
  step: AlgorithmStep;
}

export function SortingVisualizer({ step }: SortingVisualizerProps) {
  const array = step.state.array as number[] || [];
  const { comparing = [], swapping = [], sorted = [] } = step.highlight;
  const maxValue = Math.max(...array, 1);

  return (
    <div className="w-full h-full flex items-end justify-center gap-1 p-4 bg-muted/30 rounded-lg border">
      {array.map((value, index) => {
        const height = (value / maxValue) * 100;
        const isComparing = comparing.includes(index);
        const isSwapping = swapping.includes(index);
        const isSorted = sorted.includes(index);

        return (
          <div
            key={index}
            className={cn(
              'flex-1 rounded-t-sm text-center transition-all duration-300 ease-in-out',
              isSorted ? 'bg-primary/70' :
              isSwapping ? 'bg-destructive' :
              isComparing ? 'bg-accent-foreground/50' :
              'bg-secondary'
            )}
            style={{ height: `${height}%` }}
          >
            <span className="text-xs text-background opacity-0 group-hover:opacity-100">{value}</span>
          </div>
        );
      })}
    </div>
  );
}
