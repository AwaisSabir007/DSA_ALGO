import type { AlgorithmStep, Graph } from '../types';

// Basic Priority Queue implementation
class PriorityQueue<T> {
    private items: { element: T, priority: number }[] = [];

    enqueue(element: T, priority: number) {
        this.items.push({ element, priority });
        this.items.sort((a, b) => a.priority - b.priority);
    }

    dequeue(): T | undefined {
        return this.items.shift()?.element;
    }

    isEmpty(): boolean {
        return this.items.length === 0;
    }
    
    getElements(): T[] {
        return this.items.map(i => i.element);
    }
}


export function greedy(graph: Graph, targetNodeId: string | null): AlgorithmStep[] {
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

  const getHeuristic = (nodeId: string): number => {
    const node = graph.nodes.find(n => n.id === nodeId);
    return node?.heuristic ?? Infinity;
  }

  const frontier = new PriorityQueue<string>();
  frontier.enqueue(startNodeId, getHeuristic(startNodeId));
  
  const parent: Record<string, string | null> = { [startNodeId]: null };
  const visited = new Set<string>();

  addStep('initial', `Starting Greedy Best-First Search from node ${startNodeId}. Target is ${targetNodeId || 'none'}.`, {
    visited: [],
    frontier: frontier.getElements(),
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
  while (!frontier.isEmpty()) {
    const u = frontier.dequeue()!;

    if (visited.has(u)) continue;
    visited.add(u);

    addStep('visit', `Visiting node ${u} (h=${getHeuristic(u)}). It has the lowest heuristic in the frontier.`, {
        visited: [...visited],
        frontier: frontier.getElements(),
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
        frontier: frontier.getElements(),
        path,
        currentNode: [u],
        found: [u],
      });
      break;
    }

    for (const neighbor of graph.adj[u] || []) {
      const v = neighbor.node;
      if (!visited.has(v)) {
        parent[v] = u;
        frontier.enqueue(v, getHeuristic(v));
        addStep('discover', `Discovered node ${v} from ${u}. Adding to frontier with heuristic h=${getHeuristic(v)}.`, {
          visited: [...visited],
          frontier: frontier.getElements(),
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
    addStep('final', `Greedy BFS finished. Path found: ${path.join(' -> ')}.`, {
        visited: [...visited],
        frontier: [],
        path,
        currentNode: [],
        found: [targetNodeId],
      });
  } else {
    addStep('final', `Greedy BFS finished. Target node ${targetNodeId} not found.`, {
        visited: [...visited],
        frontier: [],
        path: [],
        currentNode: [],
        found: [],
    });
  }

  return steps;
}
