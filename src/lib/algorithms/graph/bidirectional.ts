import type { AlgorithmStep, Graph } from '../types';

export function bidirectional(graph: Graph, targetNodeId: string | null): AlgorithmStep[] {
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
      visitedForward: string[],
      visitedBackward: string[],
      frontierForward: string[],
      frontierBackward: string[],
      path: string[],
      currentNode: string[],
      found: string[],
      intersectionNode?: string,
    }
  ) => {
    steps.push({
      state: { graph, startNode: startNodeId, targetNode: targetNodeId },
      action,
      description,
      highlight: { ...highlight, intersectionNode: highlight.intersectionNode ? [highlight.intersectionNode] : [] },
    });
  };

  if (!targetNodeId || startNodeId === targetNodeId) {
    addStep('initial', 'Start and target nodes must be different.', {
        visitedForward: [], visitedBackward: [], frontierForward: [], frontierBackward: [], path: [], currentNode: [], found: []
    });
    return steps;
  }

  if (!graph.adj[startNodeId] || !graph.adj[targetNodeId]) {
    addStep('final', 'Start or target node not in graph.', {
        visitedForward: [], visitedBackward: [], frontierForward: [], frontierBackward: [], path: [], currentNode: [], found: []
    });
    return steps;
  }

  let queueF = [startNodeId];
  let visitedF = new Set([startNodeId]);
  let parentF: Record<string, string | null> = { [startNodeId]: null };

  let queueB = [targetNodeId];
  let visitedB = new Set([targetNodeId]);
  let parentB: Record<string, string | null> = { [targetNodeId]: null };

  addStep('initial', `Starting Bidirectional Search. Forward from ${startNodeId}, Backward from ${targetNodeId}.`, {
    visitedForward: [...visitedF],
    visitedBackward: [...visitedB],
    frontierForward: [...queueF],
    frontierBackward: [...queueB],
    path: [],
    currentNode: [startNodeId, targetNodeId],
    found: [],
  });

  let intersectionNode: string | null = null;

  while (queueF.length > 0 && queueB.length > 0) {
    // Forward search step
    let currentF = queueF.shift()!;
    addStep('visit', `Forward search visits ${currentF}.`, {
        visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [...queueF], frontierBackward: [...queueB],
        path: [], currentNode: [currentF], found: []
    });
    for (const neighbor of graph.adj[currentF] || []) {
      const v = neighbor.node;
      if (!visitedF.has(v)) {
        visitedF.add(v);
        parentF[v] = currentF;
        queueF.push(v);
        addStep('discover', `Forward search discovers ${v}.`, {
            visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [...queueF], frontierBackward: [...queueB],
            path: [], currentNode: [currentF], found: []
        });
        if (visitedB.has(v)) {
          intersectionNode = v;
          break;
        }
      }
    }
    if (intersectionNode) break;

    // Backward search step
    let currentB = queueB.shift()!;
    addStep('visit', `Backward search visits ${currentB}.`, {
        visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [...queueF], frontierBackward: [...queueB],
        path: [], currentNode: [currentB], found: []
    });
    for (const neighbor of graph.adj[currentB] || []) {
      const v = neighbor.node;
      if (!visitedB.has(v)) {
        visitedB.add(v);
        parentB[v] = currentB;
        queueB.push(v);
        addStep('discover', `Backward search discovers ${v}.`, {
            visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [...queueF], frontierBackward: [...queueB],
            path: [], currentNode: [currentB], found: []
        });
        if (visitedF.has(v)) {
          intersectionNode = v;
          break;
        }
      }
    }
    if (intersectionNode) break;
  }

  if (intersectionNode) {
    let path: string[] = [];
    let curr: string | null = intersectionNode;
    while (curr !== null) {
      path.unshift(curr);
      curr = parentF[curr];
    }
    curr = parentB[intersectionNode];
    while (curr !== null) {
      path.push(curr);
      curr = parentB[curr];
    }
    
    addStep('found', `Searches met at intersection node ${intersectionNode}. Path found.`, {
        visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [], frontierBackward: [],
        path, currentNode: [], found: path, intersectionNode
    });
    addStep('final', `Path found: ${path.join(' -> ')}`, {
        visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [], frontierBackward: [],
        path, currentNode: [], found: path, intersectionNode
    });
  } else {
    addStep('not-found', 'Searches did not meet. No path found.', {
        visitedForward: [...visitedF], visitedBackward: [...visitedB], frontierForward: [], frontierBackward: [],
        path: [], currentNode: [], found: []
    });
  }
  
  return steps;
}
