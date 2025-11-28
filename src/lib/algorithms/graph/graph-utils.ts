import type { Graph, GraphNode, GraphEdge } from '../types';

export function createGraph(): Graph {
  const nodes: GraphNode[] = [
    { id: 'A', x: 50, y: 150 },
    { id: 'B', x: 150, y: 50 },
    { id: 'C', x: 150, y: 250 },
    { id: 'D', x: 250, y: 50 },
    { id: 'E', x: 250, y: 250 },
    { id: 'F', x: 350, y: 150 },
    { id: 'G', x: 450, y: 150 },
  ];

  const edges: GraphEdge[] = [
    { source: 'A', target: 'B', weight: 4 },
    { source: 'A', target: 'C', weight: 2 },
    { source: 'B', target: 'D', weight: 5 },
    { source: 'C', target: 'E', weight: 10 },
    { source: 'D', target: 'F', weight: 3 },
    { source: 'E', target: 'F', weight: 4 },
    { source: 'F', target: 'G', weight: 7 },
  ];

  const adj: Record<string, { node: string, weight: number }[]> = {};
  nodes.forEach(node => adj[node.id] = []);
  edges.forEach(edge => {
    adj[edge.source].push({ node: edge.target, weight: edge.weight });
    adj[edge.target].push({ node: edge.source, weight: edge.weight }); // For undirected graph
  });

  return { nodes, edges, adj };
}
