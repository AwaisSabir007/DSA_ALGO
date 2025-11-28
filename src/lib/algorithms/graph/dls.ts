import type { AlgorithmStep } from '../types';
import { createGraph } from './graph-utils';

export function dls(inputData: any, targetNodeId: string | null, limit: number): AlgorithmStep[] {
  const graph = createGraph();
  const steps: AlgorithmStep[] = [];
  const startNodeId = 'A';
  
  const addStep = (
    action: string,
    description: string,
    highlight: {
      visited: string[],
      frontier: {node: string, depth: number}[],
      path: string[],
      currentNode: string[],
      found: string[],
    }
  ) => {
    steps.push({
      state: { graph, startNode: startNodeId, targetNode: targetNodeId, limit },
      action,
      description,
      highlight: { ...highlight, frontier: highlight.frontier.map(f => f.node) },
    });
  };

  const stack: {node: string, depth: number}[] = [{node: startNodeId, depth: 0}];
  const visited = new Set<string>();
  const parent: Record<string, string | null> = { [startNodeId]: null };
  const path: string[] = [];

  addStep('initial', `Starting DLS from node ${startNodeId} with limit ${limit}. Target is ${targetNodeId || 'none'}.`, {
    visited: [],
    frontier: [...stack],
    path: [],
    currentNode: [startNodeId],
    found: [],
  });

  if (!targetNodeId) {
    addStep('final', 'No target node specified.', { visited: [], frontier: [], path: [], currentNode: [], found: [] });
    return steps;
  }

  let found = false;
  while (stack.length > 0) {
    const { node: u, depth } = stack.pop()!;

    if (visited.has(u)) continue;

    visited.add(u);
    path.push(u);

    addStep('visit', `Visiting node ${u} at depth ${depth}.`, {
        visited: [...visited],
        frontier: [...stack],
        path: [...path],
        currentNode: [u],
        found: [],
    });

    if (u === targetNodeId) {
      found = true;
      let finalPath: string[] = [];
      let curr: string | null = u;
      while(curr) {
        finalPath.unshift(curr);
        curr = parent[curr];
      }
      addStep('found', `Target node ${u} found at depth ${depth}.`, {
        visited: [...visited],
        frontier: [...stack],
        path: finalPath,
        currentNode: [u],
        found: [u],
      });
      break;
    }

    if (depth >= limit) {
        addStep('limit', `Depth limit ${limit} reached at node ${u}. Backtracking.`, {
            visited: [...visited],
            frontier: [...stack],
            path: [...path],
            currentNode: [u],
            found: [],
        });
        continue; // Backtrack
    }
    
    const neighbors = [...graph.adj[u]].reverse();
    for (const neighbor of neighbors) {
      const v = neighbor.node;
      if (!visited.has(v)) {
        parent[v] = u;
        stack.push({node: v, depth: depth + 1});
        addStep('discover', `Discovered new node ${v} from ${u}. Adding to frontier.`, {
          visited: [...visited],
          frontier: [...stack],
          path: [...path],
          currentNode: [u],
          found: [],
        });
      }
    }
  }

  if (found) {
    let finalPath: string[] = [];
    let curr: string | null = targetNodeId;
    while(curr) {
        finalPath.unshift(curr);
        curr = parent[curr];
    }
    addStep('final', `DLS finished. Path found: ${finalPath.join(' -> ')}.`, {
        visited: [...visited],
        frontier: [],
        path: finalPath,
        currentNode: [],
        found: [targetNodeId],
      });
  } else {
    addStep('final', `DLS finished. Target node ${targetNodeId} not found within depth limit ${limit}.`, {
        visited: [...visited],
        frontier: [],
        path: [],
        currentNode: [],
        found: [],
    });
  }

  return steps;
}
