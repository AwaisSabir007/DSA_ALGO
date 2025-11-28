'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { AlgorithmStep, GraphNode } from '@/lib/algorithms/types';

interface GraphVisualizerProps {
  step: AlgorithmStep;
}

const NODE_RADIUS = 25;

export function GraphVisualizer({ step }: GraphVisualizerProps) {
  const { graph } = step.state;
  const {
    visited = [],
    frontier = [],
    path = [],
    currentNode = [],
    found = [],
    // For bidirectional
    visitedForward = [],
    visitedBackward = [],
    frontierForward = [],
    frontierBackward = [],
    intersectionNode = [],
  } = step.highlight;

  if (!graph) return null;

  const isBidirectional = visitedForward.length > 0 || visitedBackward.length > 0;

  return (
    <div className="w-full h-full flex flex-col justify-center items-center gap-4 p-4 bg-muted/30 rounded-lg border">
      <svg
        viewBox="0 0 500 300"
        className="w-full h-full"
      >
        <defs>
          <marker
            id="arrowhead"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--muted-foreground))" />
          </marker>
        </defs>

        {/* Edges */}
        {graph.edges.map((edge, i) => {
          const sourceNode = graph.nodes.find(n => n.id === edge.source);
          const targetNode = graph.nodes.find(n => n.id === edge.target);
          if (!sourceNode || !targetNode) return null;

          const isPathEdge = path.includes(sourceNode.id) && path.includes(targetNode.id) &&
            (path.indexOf(sourceNode.id) + 1 === path.indexOf(targetNode.id) || path.indexOf(targetNode.id) + 1 === path.indexOf(sourceNode.id));
          
          const midX = (sourceNode.x + targetNode.x) / 2;
          const midY = (sourceNode.y + targetNode.y) / 2;

          return (
            <g key={`edge-group-${i}`}>
              <line
                key={`edge-${i}`}
                x1={sourceNode.x}
                y1={sourceNode.y}
                x2={targetNode.x}
                y2={targetNode.y}
                className={cn(
                  'stroke-muted-foreground transition-all duration-300',
                  isPathEdge ? 'stroke-primary stroke-2' : 'stroke-1'
                )}
              />
              <text
                x={midX}
                y={midY - 5}
                textAnchor="middle"
                className="text-xs fill-muted-foreground font-semibold"
              >
                {edge.weight}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {graph.nodes.map((node: GraphNode) => {
          const isCurrent = currentNode.includes(node.id);
          const isFound = found.includes(node.id);
          const isPath = path.includes(node.id);
          const isIntersection = intersectionNode.includes(node.id);

          // Standard search highlights
          const isVisited = visited.includes(node.id);
          const isFrontier = frontier.includes(node.id);

          // Bidirectional search highlights
          const isVisitedF = visitedForward.includes(node.id);
          const isVisitedB = visitedBackward.includes(node.id);
          const isFrontierF = frontierForward.includes(node.id);
          const isFrontierB = frontierBackward.includes(node.id);
          
          const isVisitedBoth = isVisitedF && isVisitedB;

          return (
            <g key={`node-${node.id}`} transform={`translate(${node.x}, ${node.y})`}>
              <circle
                r={NODE_RADIUS}
                className={cn(
                  'stroke-2 transition-all duration-300',
                  isIntersection
                    ? 'fill-yellow-400/80 stroke-yellow-600'
                    : isFound
                    ? 'fill-green-500/80 stroke-green-700'
                    : isCurrent
                    ? 'fill-accent stroke-primary scale-105'
                    : isPath
                    ? 'fill-primary/50 stroke-primary'
                    : isBidirectional
                      ? isVisitedBoth ? 'fill-purple-500/50 stroke-purple-700'
                      : isVisitedF ? 'fill-blue-500/20 stroke-blue-500'
                      : isVisitedB ? 'fill-red-500/20 stroke-red-500'
                      : isFrontierF ? 'fill-blue-500/10 stroke-blue-500/50'
                      : isFrontierB ? 'fill-red-500/10 stroke-red-500/50'
                      : 'fill-card stroke-border'
                    : isVisited
                    ? 'fill-secondary stroke-border'
                    : isFrontier
                    ? 'fill-primary/20 stroke-primary/50'
                    : 'fill-card stroke-border'
                )}
              />
              {node.heuristic !== undefined && (
                <text 
                  textAnchor="middle" 
                  dy={-NODE_RADIUS - 5}
                  className="text-xs font-mono fill-primary"
                >
                  h={node.heuristic}
                </text>
              )}
              <text
                textAnchor="middle"
                dy=".3em"
                className={cn(
                  'text-lg font-bold transition-colors duration-300',
                  isFound || isIntersection ? 'fill-black' : 'fill-foreground'
                )}
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
