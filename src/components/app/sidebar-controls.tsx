'use client';

import React from 'react';
import Image from 'next/image';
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
import { Play, Pause, RotateCcw, SkipBack, SkipForward, Dna, BrainCircuit, Search, Route, ArrowDownUp, Sparkles, Upload, X, ImageIcon } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import type { AlgorithmCategory } from '@/lib/algorithms/types';
import { generateGraph } from '@/ai/flows/graph-generator';
import { Skeleton } from '../ui/skeleton';
import { useToast } from '@/hooks/use-toast';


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
  const [graphGenDescription, setGraphGenDescription] = React.useState('A graph where nodes represent cities and connections have weights representing distances.');
  const [isGeneratingGraph, setIsGeneratingGraph] = React.useState(false);
  const [graphImageDataUri, setGraphImageDataUri] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const debounceTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setGraphImageDataUri(e.target?.result as string);
        toast({
            title: "Image Uploaded",
            description: "AI will analyze this image to generate your graph.",
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handlePaste = React.useCallback((event: ClipboardEvent) => {
    const items = event.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
            const blob = items[i].getAsFile();
            if (blob) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    setGraphImageDataUri(e.target?.result as string);
                    toast({
                        title: "Image Pasted",
                        description: "AI will analyze this screenshot to generate your graph.",
                    });
                };
                reader.readAsDataURL(blob);
            }
        }
    }
  }, [toast]);

  React.useEffect(() => {
    window.addEventListener('paste', handlePaste);
    return () => {
        window.removeEventListener('paste', handlePaste);
    };
  }, [handlePaste]);


  const handleGenerateGraph = React.useCallback(async () => {
    if (isGeneratingGraph) return;
    setIsGeneratingGraph(true);
    try {
        const result = await generateGraph({
            description: graphGenDescription,
            imageDataUri: graphImageDataUri || undefined,
        });
        setGraphNodes(result.nodes);
        setGraphEdges(result.edges);
        toast({
            title: "Graph Generated",
            description: "The graph structure has been updated based on your input.",
        });
    } catch (e) {
        console.error("AI graph generation failed:", e);
        toast({
            variant: "destructive",
            title: "Generation Failed",
            description: "Could not generate graph. Please check your description or try again.",
        });
    } finally {
        setIsGeneratingGraph(false);
    }
  }, [graphGenDescription, graphImageDataUri, setGraphNodes, setGraphEdges, toast, isGeneratingGraph]);
  
  const debouncedGraphGeneration = React.useCallback(() => {
    if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = setTimeout(() => {
        handleGenerateGraph();
    }, 500);
  }, [handleGenerateGraph]);


  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-4">
            <div className="bg-primary p-2 rounded-lg">
                <Route className="text-primary-foreground h-6 w-6" />
            </div>
            <h2 className="text-2xl font-headline font-bold text-primary">AlgoView</h2>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Algorithm Selection</SidebarGroupLabel>
          <SidebarGroupContent>
            <Select value={algorithmId} onValueChange={setAlgorithmId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select an algorithm" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ALGORITHM_CATEGORIES).map(([category, algos]) => (
                  <SelectGroup key={category}>
                    <SelectLabel className="capitalize font-bold text-primary">{category}</SelectLabel>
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
          <SidebarGroupLabel>Input Data</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-4">
            {showDataInput && (
              <div className="space-y-2">
                <Label>Array Elements</Label>
                <Textarea
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  placeholder="Enter numbers (e.g., 5, 2, 8)"
                  className="font-code text-sm"
                />
                <Button variant="secondary" size="sm" className="w-full" onClick={handleRandomize}>
                  <Dna className="mr-2 h-4 w-4" /> Randomize Array
                </Button>
              </div>
            )}
            {showGraphInputs && (
               <div className="space-y-4">
                <div className="space-y-4 p-3 rounded-lg border border-primary/20 bg-primary/5 shadow-inner">
                    <Label htmlFor='ai-graph-gen' className='flex items-center gap-2 font-semibold text-primary text-sm'>
                        <Sparkles className="h-4 w-4" />
                        AI Graph Generator
                    </Label>
                    <Textarea
                        id="ai-graph-gen"
                        value={graphGenDescription}
                        onChange={(e) => setGraphGenDescription(e.target.value)}
                        placeholder='Describe your graph or city connections...'
                        className="text-xs h-20"
                    />

                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    
                    {!graphImageDataUri ? (
                        <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => fileInputRef.current?.click()}>
                            <Upload className="mr-2 h-3 w-3" /> Upload or Paste Image
                        </Button>
                    ) : (
                        <div className="relative border rounded-md p-1 group">
                             <Image src={graphImageDataUri} alt="Graph preview" width={250} height={150} className="rounded-md object-contain max-h-32 w-full"/>
                             <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setGraphImageDataUri(null)}>
                                <X className="h-3 w-3" />
                             </Button>
                        </div>
                    )}


                    <Button variant="default" size="sm" className="w-full font-bold" onClick={debouncedGraphGeneration} disabled={isGeneratingGraph}>
                        {isGeneratingGraph ? <Skeleton className="h-4 w-24 bg-primary-foreground/20" /> : <><ImageIcon className="mr-2 h-4 w-4"/> Generate Graph</>}
                    </Button>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Nodes (JSON)</Label>
                  <Textarea
                    value={graphNodes}
                    onChange={(e) => setGraphNodes(e.target.value)}
                    className="font-code text-[10px] h-24"
                  />
                </div>
                <div className="space-y-2">
                   <Label className="text-xs text-muted-foreground">Edges (JSON)</Label>
                   <Textarea
                    value={graphEdges}
                    onChange={(e) => setGraphEdges(e.target.value)}
                    className="font-code text-[10px] h-24"
                  />
                </div>
              </div>
            )}
            
            {showTargetInput && (
              <div className="space-y-1">
                 <Label htmlFor='target' className='flex items-center gap-2 text-sm'>
                    {algorithmCategory === 'searching' ? <Search className="h-4 w-4 text-primary"/> : <Route className="h-4 w-4 text-primary"/>} 
                    Target {algorithmCategory === 'graph' ? 'Node' : 'Value'}
                </Label>
                 <Input 
                  id="target"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder={algorithmCategory === 'graph' ? 'e.g., V7' : 'e.g., 42'}
                  className="font-code text-sm"
                />
              </div>
            )}

            {showDepthLimitInput && (
              <div className="space-y-1">
                 <Label htmlFor='depth-limit' className='flex items-center gap-2 text-sm'>
                    <ArrowDownUp className="h-4 w-4 text-primary"/>
                    Max Depth Limit
                </Label>
                 <Input
                  id="depth-limit"
                  type="number"
                  value={depthLimit}
                  onChange={(e) => setDepthLimit(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="font-code text-sm"
                />
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />
        
        <SidebarGroup>
          <SidebarGroupLabel>Preferences</SidebarGroupLabel>
            <SidebarGroupContent className="flex items-center justify-between p-2">
                <div className="flex items-center gap-2">
                    <BrainCircuit className="h-4 w-4 text-primary" />
                    <Label htmlFor="ai-switch" className="text-sm">AI Helper</Label>
                </div>
                <Switch id="ai-switch" checked={isAiEnabled} onCheckedChange={setIsAiEnabled} />
            </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
      <SidebarFooter className="border-t bg-muted/20">
        <div className="p-4 space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
                <Label>Animation Speed</Label>
                <span className="text-primary font-bold">{speed}%</span>
            </div>
            <Slider
              value={[speed]}
              onValueChange={(value) => setSpeed(value[0])}
              min={1}
              max={100}
              step={1}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-center items-center gap-4">
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={handleStepBack}>
                <SkipBack className="h-5 w-5" />
                </Button>
                <Button variant="default" size="icon" className="h-14 w-14 rounded-full shadow-lg" onClick={handlePlayPause}>
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
                </Button>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={handleStepForward}>
                <SkipForward className="h-5 w-5" />
                </Button>
            </div>
            <Button variant="outline" className="w-full mt-2" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" /> Reset Animation
            </Button>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}
