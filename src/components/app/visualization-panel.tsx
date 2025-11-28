'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SortingVisualizer } from './sorting-visualizer';
import type { Algorithm, AlgorithmStep } from '@/lib/algorithms/types';

interface VisualizationPanelProps {
  algorithm?: Algorithm;
  currentStep?: AlgorithmStep;
  totalSteps: number;
  currentStepIndex: number;
  setCurrentStepIndex: (index: number) => void;
}

export function VisualizationPanel({
  algorithm,
  currentStep,
  totalSteps,
  currentStepIndex,
  setCurrentStepIndex,
}: VisualizationPanelProps) {
  const progress = totalSteps > 1 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0;

  return (
    <Card className="flex-grow flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">{algorithm?.name || 'Algorithm Visualizer'}</CardTitle>
        <CardDescription>{algorithm?.description || 'Select an algorithm to begin.'}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col space-y-4">
        <div className="relative flex-grow min-h-[250px] md:min-h-[300px]">
          {algorithm?.category === 'sorting' && currentStep && <SortingVisualizer step={currentStep} />}
          {!algorithm && (
             <div className="absolute inset-0 flex items-center justify-center bg-muted/50 rounded-lg">
                <p className="text-muted-foreground">Select an algorithm and press Start</p>
            </div>
          )}
        </div>
        <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
                <span>Step {Math.min(currentStepIndex + 1, totalSteps)} of {totalSteps}</span>
                <span>{progress.toFixed(0)}%</span>
            </div>
            <Progress value={progress} />
        </div>
      </CardContent>
    </Card>
  );
}
