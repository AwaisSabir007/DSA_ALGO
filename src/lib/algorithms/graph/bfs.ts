import type { AlgorithmStep, Graph } from '../types';

export function bfs(graph: Graph, targetNodeId: string | null): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  
  if (!graph || !graph.nodes || graph.nodes.length === 0) {
    steps.push({
      state: { graph: { nodes: [], edges: [], adj: {} } },
      action: 'error',
      description: 'Cannot run algorithm. Graph is not defined.',
      highlight: {},
    });
    return steps;
  }
  
  const startNodeId = graph.nodes[0].id;

  const addStep = (
    action: string,
    description: string,
    highlight: {
      visited: string[],
      frontier: string[],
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

  const queue: string[] = [startNodeId];
  const visited = new Set<string>([startNodeId]);
  const parent: Record<string, string | null> = { [startNodeId]: null };

  addStep('initial', `Starting BFS from node ${startNodeId}. Target is ${targetNodeId || 'none'}.`, {
    visited: [startNodeId],
    frontier: [...queue],
    path: [],
    currentNode: [startNodeId],
    found: [],
  });

  if (!targetNodeId) {
    addStep('final', 'No target node specified.', { visited: [], frontier: [], path: [], currentNode: [], found: [] });
    return steps;
  }
  
  if (!graph.adj[startNodeId]) {
     addStep('final', `Start node ${startNodeId} not in graph.`, { visited: [], frontier: [], path: [], currentNode: [], found: [] });
     return steps;
  }

  let found = false;
  while (queue.length > 0) {
    const u = queue.shift()!;

    addStep('visit', `Visiting node ${u}.`, {
        visited: [...visited],
        frontier: [...queue],
        path: [],
        currentNode: [u],
        found: [],
    });

    if (u === targetNodeId) {
      found = true;
      let path: string[] = [];
      let curr: string | null = u;
      while(curr) {
        path.unshift(curr);
        curr = parent[curr];
      }
      addStep('found', `Target node ${u} found.`, {
        visited: [...visited],
        frontier: [...queue],
        path,
        currentNode: [u],
        found: [u],
      });
      break;
    }

    for (const neighbor of graph.adj[u] || []) {
      const v = neighbor.node;
      if (!visited.has(v)) {
        visited.add(v);
        parent[v] = u;
        queue.push(v);
        addStep('discover', `Discovered new node ${v} from ${u}. Adding to frontier.`, {
          visited: [...visited],
          frontier: [...queue],
          path: [],
          currentNode: [u],
          found: [],
        });
      }
    }
  }

  if (found) {
    let path: string[] = [];
    let curr: string | null = targetNodeId;
    while(curr) {
        path.unshift(curr);
        curr = parent[curr];
    }
    addStep('final', `BFS finished. Path found: ${path.join(' -> ')}.`, {
        visited: [...visited],
        frontier: [],
        path,
        currentNode: [],
        found: [targetNodeId],
      });
  } else {
    addStep('final', `BFS finished. Target node ${targetNodeId} not found.`, {
        visited: [...visited],
        frontier: [],
        path: [],
        currentNode: [],
        found: [],
    });
  }

  return steps;
}
