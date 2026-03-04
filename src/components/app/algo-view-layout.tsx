'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { SidebarControls } from './sidebar-controls';
import { VisualizationPanel } from './visualization-panel';
import { AIExplainer } from './ai-explainer';
import { ALGORITHMS, ALGORITHM_RUNNERS } from '@/lib/algorithms';
import type { AlgorithmStep, Graph, GraphNode, GraphEdge } from '@/lib/algorithms/types';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { DEFAULT_GRAPH_EDGES, DEFAULT_GRAPH_NODES } from '@/lib/algorithms/graph/graph-utils';

const DEFAULT_ALGORITHM = 'bubble-sort';
const DEFAULT_DATA = '22, 11, 43, 5, 29, 18, 38, 14';
const DEFAULT_TARGET = 'G';
const DEFAULT_DEPTH_LIMIT = 2;

function generateRandomArray(size: number, max: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * max) + 1);
}

export function AlgoViewLayout() {
  const [algorithmId, setAlgorithmId] = useState(DEFAULT_ALGORITHM);
  const [inputData, setInputData] = useState(DEFAULT_DATA);
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const [depthLimit, setDepthLimit] = useState(DEFAULT_DEPTH_LIMIT);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(50);
  const [layoutKey, setLayoutKey] = useState(Date.now());
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [graphNodes, setGraphNodes] = useState(DEFAULT_GRAPH_NODES);
  const [graphEdges, setGraphEdges] = useState(DEFAULT_GRAPH_EDGES);


  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const algorithm = ALGORITHMS.find((a) => a.id === algorithmId);

  const parseInputData = useCallback(() => {
    if (algorithm?.category === 'graph') {
        try {
            const nodes: GraphNode[] = JSON.parse(graphNodes);
            const edges: GraphEdge[] = JSON.parse(graphEdges);
            
            const adj: Record<string, { node: string, weight: number }[]> = {};
            nodes.forEach(node => adj[node.id] = []);
            edges.forEach(edge => {
                adj[edge.source]?.push({ node: edge.target, weight: edge.weight });
                // For undirected graphs, add the reverse edge if it's not a bidirectional-search
                if (algorithmId !== 'bidirectional-search') {
                  if (!adj[edge.target]) adj[edge.target] = [];
                  adj[edge.target]?.push({ node: edge.source, weight: edge.weight });
                }
            });

            return { nodes, edges, adj };
        } catch (e) {
            console.error("Invalid graph JSON:", e);
            // Return a default empty graph on parse error
            return { nodes: [], edges: [], adj: {} };
        }
    }
    return inputData
      .split(',')
      .map((item) => parseInt(item.trim(), 10))
      .filter((num) => !isNaN(num));
  }, [inputData, algorithm?.category, graphNodes, graphEdges, algorithmId]);
  
  const parseTarget = useCallback(() => {
    if (algorithm?.category === 'graph') {
        return target.trim().toUpperCase() || null;
    }
    const num = parseInt(target.trim(), 10);
    return isNaN(num) ? null : num;
  }, [target, algorithm?.category]);


  const reset = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    const parsedData = parseInputData();
    const parsedTarget = parseTarget();
    
    const runner = ALGORITHM_RUNNERS[algorithmId];
    if (runner) {
      const newSteps = runner(parsedData, parsedTarget, depthLimit);
      setSteps(newSteps);
    } else {
      setSteps([]);
    }
    setCurrentStepIndex(0);
  }, [algorithmId, parseInputData, parseTarget, depthLimit]);
  
  // Effect to reset when core settings change
  useEffect(() => {
    setLayoutKey(Date.now()); // Forces re-mount of children to clear their state
    reset();
  }, [algorithmId, inputData, target, depthLimit, reset, graphNodes, graphEdges]);

  // Intelligent target selection for graphs
  useEffect(() => {
    const currentAlgo = ALGORITHMS.find(a => a.id === algorithmId);
    if (currentAlgo?.category === 'graph') {
        try {
            const nodes = JSON.parse(graphNodes);
            if (nodes.length > 0) {
                // If the current target isn't in the new graph, default to the last node
                const targetExists = nodes.some((n: any) => n.id === target);
                if (!targetExists) {
                    const lastNodeId = nodes[nodes.length - 1].id;
                    setTarget(lastNodeId);
                }
            }
        } catch (e) {
            // Fallback
        }
    } else if (currentAlgo?.category === 'searching' && target === 'G') {
        setTarget('18');
    }
  }, [algorithmId, graphNodes, target]);


  const handleRandomize = useCallback(() => {
    if (algorithm?.category === 'sorting' || algorithm?.category === 'searching') {
        const randomArray = generateRandomArray(8, 50);
        setInputData(randomArray.join(', '));
    }
  }, [algorithm?.category]);

  useEffect(() => {
    if (isPlaying && currentStepIndex < steps.length - 1) {
      timerRef.current = setTimeout(() => {
        setCurrentStepIndex((prev) => prev + 1);
      }, 500 / (speed / 50));
    } else {
      setIsPlaying(false);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentStepIndex, steps.length, speed]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentStepIndex >= steps.length - 1) {
        reset();
        setTimeout(() => setIsPlaying(true), 100);
      } else {
        setIsPlaying(true);
      }
    }
  };

  const handleStepForward = () => {
    if (currentStepIndex < steps.length - 1) {
      setIsPlaying(false);
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handleStepBack = () => {
    if (currentStepIndex > 0) {
      setIsPlaying(false);
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const currentStep = steps[currentStepIndex];
  const previousExplanation = steps[currentStepIndex > 1 ? currentStepIndex - 2 : 0]?.description;


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarControls
          algorithmId={algorithmId}
          setAlgorithmId={setAlgorithmId}
          algorithmCategory={algorithm?.category}
          inputData={inputData}
          setInputData={setInputData}
          target={target}
          setTarget={setTarget}
          depthLimit={depthLimit}
          setDepthLimit={setDepthLimit}
          handleRandomize={handleRandomize}
          handleReset={reset}
          isPlaying={isPlaying}
          handlePlayPause={handlePlayPause}
          handleStepBack={handleStepBack}
          handleStepForward={handleStepForward}
          speed={speed}
          setSpeed={setSpeed}
          isAiEnabled={isAiEnabled}
          setIsAiEnabled={setIsAiEnabled}
          graphNodes={graphNodes}
          setGraphNodes={setGraphNodes}
          graphEdges={graphEdges}
          setGraphEdges={setGraphEdges}
        />
      </Sidebar>
      <SidebarInset>
        <div key={layoutKey} className="flex flex-col h-full min-h-svh p-4 md:p-6 space-y-4">
          <VisualizationPanel
            algorithm={algorithm}
            currentStep={currentStep}
            totalSteps={steps.length}
            currentStepIndex={currentStepIndex}
            setCurrentStepIndex={setCurrentStepIndex}
          />
          <Separator />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
                <CardContent className="p-4">
                    <h3 className="font-headline text-lg font-semibold mb-2">Code Step</h3>
                    <pre className="font-code bg-muted p-4 rounded-md text-sm overflow-x-auto min-h-[100px] flex items-center">
                        <code>{currentStep?.description || 'Start the algorithm to see the steps.'}</code>
                    </pre>
                </CardContent>
            </Card>
            <AIExplainer
                isAiEnabled={isAiEnabled}
                algorithmName={algorithm?.name || ''}
                currentStep={currentStep}
                previousExplanation={previousExplanation}
                isPlaying={isPlaying}
            />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
