'use client';

import React from 'react';
import {
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { ALGORITHMS, ALGORITHM_CATEGORIES } from '@/lib/algorithms';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Dna, BrainCircuit, Search, Route, ArrowDownUp, Sparkles } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import type { AlgorithmCategory } from '@/lib/algorithms/types';
import { generateGraphFromDescription } from '@/ai/flows/graph-generator';
import { Skeleton } from '../ui/skeleton';

interface SidebarControlsProps {
  algorithmId: string;
  setAlgorithmId: (id: string) => void;
  algorithmCategory?: AlgorithmCategory;
  inputData: string;
  setInputData: (data: string) => void;
  target: string;
  setTarget: (target: string) => void;
  depthLimit: number;
  setDepthLimit: (limit: number) => void;
  handleRandomize: () => void;
  handleReset: () => void;
  isPlaying: boolean;
  handlePlayPause: () => void;
  handleStepBack: () => void;
  handleStepForward: () => void;
  speed: number;
  setSpeed: (speed: number) => void;
  isAiEnabled: boolean;
  setIsAiEnabled: (enabled: boolean) => void;
  graphNodes: string;
  setGraphNodes: (nodes: string) => void;
  graphEdges: string;
  setGraphEdges: (edges: string) => void;
}

export function SidebarControls({
  algorithmId,
  setAlgorithmId,
  algorithmCategory,
  inputData,
  setInputData,
  target,
  setTarget,
  depthLimit,
  setDepthLimit,
  handleRandomize,
  handleReset,
  isPlaying,
  handlePlayPause,
  handleStepBack,
  handleStepForward,
  speed,
  setSpeed,
  isAiEnabled,
  setIsAiEnabled,
  graphNodes,
  setGraphNodes,
  graphEdges,
  setGraphEdges,
}: SidebarControlsProps) {
  const showDataInput = algorithmCategory === 'sorting' || algorithmCategory === 'searching';
  const showTargetInput = algorithmCategory === 'searching' || algorithmCategory === 'graph';
  const showDepthLimitInput = algorithmId === 'dls';
  const showGraphInputs = algorithmCategory === 'graph';
  const [graphGenDescription, setGraphGenDescription] = React.useState('A simple graph with nodes A, B, C, and D. A connects to B and C. B connects to D.');
  const [isGeneratingGraph, setIsGeneratingGraph] = React.useState(false);
  
  const handleGenerateGraph = async () => {
    setIsGeneratingGraph(true);
    try {
        const result = await generateGraphFromDescription({
            description: graphGenDescription
        });
        setGraphNodes(result.nodes);
        setGraphEdges(result.edges);
    } catch (e) {
        console.error("AI graph generation failed:", e);
        // You could add a toast notification here to inform the user
    } finally {
        setIsGeneratingGraph(false);
    }
  };
  
  return (
    <>
      <SidebarHeader>
        <h2 className="text-2xl font-headline font-bold text-primary">AlgoView</h2>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Algorithm</SidebarGroupLabel>
          <SidebarGroupContent>
            <Select value={algorithmId} onValueChange={setAlgorithmId}>
              <SelectTrigger>
                <SelectValue placeholder="Select an algorithm" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ALGORITHM_CATEGORIES).map(([category, algos]) => (
                  <SelectGroup key={category}>
                    <SelectLabel className="capitalize">{category}</SelectLabel>
                    {algos.map((algo) => (
                      <SelectItem key={algo.id} value={algo.id}>
                        {algo.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Data</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-4">
            {showDataInput && (
              <div className="space-y-2">
                <Textarea
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  placeholder="Enter comma-separated numbers"
                  className="font-code"
                />
                <Button variant="secondary" size="sm" className="w-full" onClick={handleRandomize}>
                  <Dna /> Randomize
                </Button>
              </div>
            )}
            {showGraphInputs && (
               <div className="space-y-4">
                <div className="space-y-4 p-2 rounded-md border border-dashed border-primary/50 bg-primary/5">
                    <Label htmlFor='ai-graph-gen' className='flex items-center gap-2 font-semibold text-primary'>
                        <Sparkles className="text-primary" />
                        Generate Graph with AI
                    </Label>
                    <Textarea
                        id="ai-graph-gen"
                        value={graphGenDescription}
                        onChange={(e) => setGraphGenDescription(e.target.value)}
                        placeholder='e.g., A graph where A connects to B and C, and B connects to D.'
                        className="font-code h-24"
                    />
                    <Button variant="default" size="sm" className="w-full" onClick={handleGenerateGraph} disabled={isGeneratingGraph}>
                        {isGeneratingGraph ? <Skeleton className="h-4 w-20" /> : "Generate Graph"}
                    </Button>
                </div>
                <div className="space-y-2">
                  <Label htmlFor='graph-nodes'>Nodes (JSON)</Label>
                  <Textarea
                    id="graph-nodes"
                    value={graphNodes}
                    onChange={(e) => setGraphNodes(e.target.value)}
                    placeholder='[{"id": "A", "x": 50, "y": 50}, ...]'
                    className="font-code h-32"
                  />
                </div>
                <div className="space-y-2">
                   <Label htmlFor='graph-edges'>Edges (JSON)</Label>
                   <Textarea
                    id="graph-edges"
                    value={graphEdges}
                    onChange={(e) => setGraphEdges(e.target.value)}
                    placeholder='[{"source": "A", "target": "B", "weight": 1}, ...]'
                    className="font-code h-32"
                  />
                </div>
              </div>
            )}
            {algorithmCategory === 'graph' && algorithmId !== 'bidirectional-search' && (
                <div className="text-xs text-muted-foreground p-2 rounded-md bg-muted/50">
                    Graph algorithms start from node 'A' by default.
                </div>
            )}
            {algorithmId === 'bidirectional-search' && (
                <div className="text-xs text-muted-foreground p-2 rounded-md bg-muted/50">
                    Bidirectional Search runs from a hardcoded start (A) to your chosen target node.
                </div>
            )}
            {showTargetInput && (
              <div className="space-y-1">
                 <Label htmlFor='target' className='flex items-center gap-2'>
                    {algorithmCategory === 'searching' ? <Search className="text-primary"/> : <Route className="text-primary"/>} 
                    Target {algorithmCategory === 'graph' ? 'Node' : 'Value'}
                </Label>
                 <Input 
                  id="target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder={algorithmCategory === 'graph' ? 'Enter a node ID (e.g., G)' : 'Enter a number to find'}
                  className="font-code"
                />
              </div>
            )}
            {showDepthLimitInput && (
              <div className="space-y-1">
                 <Label htmlFor='depth-limit' className='flex items-center gap-2'>
                    <ArrowDownUp className="text-primary"/>
                    Depth Limit
                </Label>
                 <Input
                  id="depth-limit"
                  type="number"
                  value={depthLimit}
                  onChange={(e) => setDepthLimit(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  placeholder="Enter a depth limit"
                  className="font-code"
                />
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />
        
        <SidebarGroup>
          <SidebarGroupLabel>AI Explainer</SidebarGroupLabel>
            <SidebarGroupContent className="flex items-center space-x-2">
                <BrainCircuit className="text-primary" />
                <Label htmlFor="ai-switch">Enable AI Helper</Label>
                <Switch id="ai-switch" checked={isAiEnabled} onCheckedChange={setIsAiEnabled} />
            </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
      <SidebarFooter>
        <div className="p-2 space-y-4">
          <div>
            <Label>Speed</Label>
            <Slider
              value={[speed]}
              onValueChange={(value) => setSpeed(value[0])}
              min={1}
              max={100}
              step={1}
            />
          </div>
          <div className="flex justify-center space-x-2">
            <Button variant="ghost" size="icon" onClick={handleStepBack}>
              <SkipBack />
            </Button>
            <Button variant="default" size="icon" onClick={handlePlayPause}>
              {isPlaying ? <Pause /> : <Play />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleStepForward}>
              <SkipForward />
            </Button>
          </div>
          <Button variant="outline" className="w-full" onClick={handleReset}>
            <RotateCcw /> Reset
          </Button>
        </div>
      </SidebarFooter>
    </>
  );
}
