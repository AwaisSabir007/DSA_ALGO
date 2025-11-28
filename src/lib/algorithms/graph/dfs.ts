import type { AlgorithmStep } from '../types';
import { createGraph } from './graph-utils';

export function dfs(inputData: any, targetNodeId: string | null): AlgorithmStep[] {
  const graph = createGraph();
  const steps: AlgorithmStep[] = [];
  const startNodeId = 'A';
  
  const addStep = (
    action: string,
    description: string,
    highlight: {
      visited: string[],
      frontier: string[], // In DFS, this is a stack
      path: string[],
      currentNode: string[],
      found: string[],
    }
  ) => {
    steps.push({
      state: { graph, startNode: startNodeId, targetNode: targetNodeId },
      action,
      description,
      highlight,
    });
  };

  const stack: string[] = [startNodeId];
  const visited = new Set<string>();
  const parent: Record<string, string | null> = { [startNodeId]: null };
  const path: string[] = [];

  addStep('initial', `Starting DFS from node ${startNodeId}. Target is ${targetNodeId || 'none'}.`, {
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
    const u = stack.pop()!;

    if (visited.has(u)) continue;

    visited.add(u);
    path.push(u);

    addStep('visit', `Visiting node ${u}.`, {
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
      addStep('found', `Target node ${u} found.`, {
        visited: [...visited],
        frontier: [...stack],
        path: finalPath,
        currentNode: [u],
        found: [u],
      });
      break;
    }
    
    // Add neighbors to stack in reverse order to visit them in alphabetical order
    const neighbors = [...graph.adj[u]].reverse();
    for (const neighbor of neighbors) {
      const v = neighbor.node;
      if (!visited.has(v)) {
        parent[v] = u;
        stack.push(v);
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
    addStep('final', `DFS finished. Path found: ${finalPath.join(' -> ')}.`, {
        visited: [...visited],
        frontier: [],
        path: finalPath,
        currentNode: [],
        found: [targetNodeId],
      });
  } else {
    addStep('final', `DFS finished. Target node ${targetNodeId} not found.`, {
        visited: [...visited],
        frontier: [],
        path: [],
        currentNode: [],
        found: [],
    });
  }

  return steps;
}
