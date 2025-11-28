import type { Graph, GraphNode, GraphEdge } from '../types';

export const DEFAULT_GRAPH_NODES = JSON.stringify([
  { "id": "A", "x": 250, "y": 25, "heuristic": 38 },
  { "id": "B", "x": 100, "y": 100, "heuristic": 32 },
  { "id": "C", "x": 400, "y": 100, "heuristic": 32 },
  { "id": "D", "x": 50, "y": 200, "heuristic": 22 },
  { "id": "E", "x": 200, "y": 200, "heuristic": 22 },
  { "id": "F", "x": 350, "y": 200, "heuristic": 10 },
  { "id": "G", "x": 450, "y": 275, "heuristic": 0 }
], null, 2);

export const DEFAULT_GRAPH_EDGES = JSON.stringify([
    { "source": "A", "target": "B", "weight": 4 },
    { "source": "A", "target": "C", "weight": 2 },
    { "source": "B", "target": "D", "weight": 5 },
    { "source": "B", "target": "E", "weight": 10 },
    { "source": "C", "target": "F", "weight": 3 },
    { "source": "E", "target": "F", "weight": 4 },
    { "source": "F", "target": "G", "weight": 7 }
], null, 2);
