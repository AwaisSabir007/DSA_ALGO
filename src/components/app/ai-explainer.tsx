'use client';

import React, { useState, useEffect } from 'react';
import { algorithmStepExplainer } from '@/ai/flows/algorithm-step-explainer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { AlgorithmStep } from '@/lib/algorithms/types';
import { BrainCircuit } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AIExplainerProps {
  isAiEnabled: boolean;
  algorithmName: string;
  currentStep?: AlgorithmStep;
  previousExplanation?: string;
}

export function AIExplainer({
  isAiEnabled,
  algorithmName,
  currentStep,
  previousExplanation,
}: AIExplainerProps) {
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentStep || !isAiEnabled) {
        setExplanation('');
        return;
    };
    
    // Define which actions should trigger a new explanation to avoid rate limiting.
    const significantActions = ['initial', 'swap', 'insert', 'partition', 'update-min'];

    if (significantActions.includes(currentStep.action)) {
        const fetchExplanation = async () => {
          setIsLoading(true);
          setError(null);
          try {
            const result = await algorithmStepExplainer({
              algorithmName,
              currentState: currentStep.state,
              previousExplanation: explanation || previousExplanation,
            });
            setExplanation(result.explanation);
          } catch (e) {
            console.error('AI explanation failed:', e);
            setError('Could not get an explanation from the AI helper.');
            setExplanation('');
          } finally {
            setIsLoading(false);
          }
        };

        fetchExplanation();
    } else if (currentStep.action === 'final') {
        setExplanation('The algorithm has completed execution.');
    }

  }, [currentStep, algorithmName, isAiEnabled, explanation, previousExplanation]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <BrainCircuit className="text-primary" />
          AI Step Explainer
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!isAiEnabled ? (
            <Alert variant="default" className="bg-muted/50">
                <AlertTitle>AI Explainer Disabled</AlertTitle>
                <AlertDescription>Enable the AI helper in the sidebar to get real-time explanations.</AlertDescription>
            </Alert>
        ) : error ? (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        ) : isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {explanation || 'The AI will explain significant steps here. Start the algorithm to see it in action.'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
