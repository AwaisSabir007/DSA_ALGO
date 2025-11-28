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
    { source: 'A', target: 'B' },
    { source: 'A', target: 'C' },
    { source: 'B', target: 'D' },
    { source: 'C', target: 'E' },
    { source: 'D', target: 'F' },
    { source: 'E', target: 'F' },
    { source: 'F', target: 'G' },
  ];

  const adj: Record<string, string[]> = {};
  nodes.forEach(node => adj[node.id] = []);
  edges.forEach(edge => {
    adj[edge.source].push(edge.target);
    adj[edge.target].push(edge.source); // For undirected graph
  });

  return { nodes, edges, adj };
}
