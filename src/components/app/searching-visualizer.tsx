'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { AlgorithmStep } from '@/lib/algorithms/types';
import { Target } from 'lucide-react';

interface SearchingVisualizerProps {
  step: AlgorithmStep;
}

export function SearchingVisualizer({ step }: SearchingVisualizerProps) {
  const array = step.state.array as number[] || [];
  const { comparing = [], found = [], discarded = [], range = [] } = step.highlight;
  const targetValue = step.state.target;
  
  const showRange = range.length === 2;

  return (
    <div className="w-full h-full flex flex-col justify-center items-center gap-4 p-4 bg-muted/30 rounded-lg border">
        <div className="flex items-center gap-2 text-lg font-semibold">
            <Target className="text-primary" />
            <span>Searching for: {targetValue}</span>
        </div>
      <div className="w-full flex items-center justify-center gap-2">
        {array.map((value, index) => {
          const isComparing = comparing.includes(index);
          const isFound = found.includes(index);
          const isDiscarded = discarded.includes(index);
          const inRange = showRange && index >= range[0] && index <= range[1];
          
          return (
            <div
              key={index}
              className={cn(
                'w-16 h-16 flex items-center justify-center rounded-md text-lg font-bold border-2 transition-all duration-300',
                isFound
                  ? 'bg-green-500/80 border-green-700 text-white scale-110'
                  : isComparing
                  ? 'bg-accent border-primary scale-105'
                  : isDiscarded
                  ? 'bg-secondary border-muted text-muted-foreground opacity-50'
                  : inRange ? 'bg-primary/10 border-primary/50' : 'bg-card border-border'
              )}
            >
              {value}
            </div>
          );
        })}
      </div>
       {showRange && (
        <div className="text-sm text-muted-foreground mt-2">
            Current search range: Index {range[0]} to {range[1]}
        </div>
      )}
    </div>
  );
}
