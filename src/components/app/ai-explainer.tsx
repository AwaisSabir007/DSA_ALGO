'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  isPlaying: boolean;
}

export function AIExplainer({
  isAiEnabled,
  algorithmName,
  currentStep,
  previousExplanation,
  isPlaying,
}: AIExplainerProps) {
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchExplanation = useCallback(async (step: AlgorithmStep) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await algorithmStepExplainer({
        algorithmName,
        currentState: step.state,
        previousExplanation,
      });
      setExplanation(result.explanation);
    } catch (e) {
      console.error('AI explanation failed:', e);
      setError('Could not get an explanation from the AI helper.');
      setExplanation('');
    } finally {
      setIsLoading(false);
    }
  }, [algorithmName, previousExplanation]);

  useEffect(() => {
    // Clear any pending API calls when component unmounts or dependencies change
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Always clear previous timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    setIsLoading(false); // Cancel loading state if a new step comes in

    if (!currentStep || !isAiEnabled || isPlaying) {
      if (isPlaying) {
        setExplanation('AI explanations are paused during playback.');
      } else {
         // Reset explanation when algorithm is not running or AI is off
         if (explanation !== 'The algorithm has completed execution.') {
            setExplanation('');
         }
      }
      return;
    }
    
    const significantActions = ['initial', 'swap', 'insert', 'partition', 'update-min', 'visit', 'discover', 'found', 'limit', 'compare', 'select'];
    const currentAction = currentStep.action;

    if (currentAction === 'final') {
        setExplanation('The algorithm has completed execution.');
    } else if (significantActions.includes(currentAction)) {
      setIsLoading(true); // Show loading skeleton immediately
      debounceTimeoutRef.current = setTimeout(() => {
        fetchExplanation(currentStep);
      }, 300); // 300ms debounce delay
    }

  }, [currentStep, isAiEnabled, isPlaying, fetchExplanation, explanation]);

  useEffect(() => {
    // Reset explanation when algorithm changes
    setExplanation('');
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
  }, [algorithmName]);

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
