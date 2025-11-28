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

export function ucs(graph: Graph, targetNodeId: string | null): AlgorithmStep[] {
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

  const frontier = new PriorityQueue<string>();
  frontier.enqueue(startNodeId, 0);
  
  const parent: Record<string, string | null> = { [startNodeId]: null };
  const costSoFar: Record<string, number> = { [startNodeId]: 0 };

  addStep('initial', `Starting UCS from node ${startNodeId}. Target is ${targetNodeId || 'none'}.`, {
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

    addStep('visit', `Visiting node ${u} (cost: ${costSoFar[u]}). It's the cheapest node in the frontier.`, {
        visited: Object.keys(costSoFar).filter(node => node !== u),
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
      addStep('found', `Target node ${u} found with a total cost of ${costSoFar[u]}.`, {
        visited: Object.keys(costSoFar),
        frontier: frontier.getElements(),
        path,
        currentNode: [u],
        found: [u],
      });
      break;
    }

    for (const neighbor of graph.adj[u] || []) {
      const v = neighbor.node;
      const newCost = costSoFar[u] + neighbor.weight;
      if (!(v in costSoFar) || newCost < costSoFar[v]) {
        costSoFar[v] = newCost;
        parent[v] = u;
        frontier.enqueue(v, newCost);
        addStep('discover', `Discovered/updated node ${v} from ${u}. New cost: ${newCost}. Adding to frontier.`, {
          visited: Object.keys(costSoFar).filter(node => node !== v),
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
    addStep('final', `UCS finished. Path found: ${path.join(' -> ')} with cost ${costSoFar[targetNodeId]}.`, {
        visited: Object.keys(costSoFar),
        frontier: [],
        path,
        currentNode: [],
        found: [targetNodeId],
      });
  } else {
    addStep('final', `UCS finished. Target node ${targetNodeId} not found.`, {
        visited: Object.keys(costSoFar),
        frontier: [],
        path: [],
        currentNode: [],
        found: [],
    });
  }

  return steps;
}
