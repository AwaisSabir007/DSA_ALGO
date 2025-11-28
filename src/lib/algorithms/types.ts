export type AlgorithmCategory = "sorting" | "searching" | "graph";

export interface Algorithm {
  id: string;
  name: string;
  category: AlgorithmCategory;
  description: string;
}

export interface AlgorithmState {
  [key:string]: any;
}

export type Highlight = {
  [key: string]: number[] | readonly number[] | string[];
};

export interface AlgorithmStep {
  state: AlgorithmState;
  // A machine-readable description of the action (e.g., 'compare', 'swap')
  action: string;
  // A human-readable description of the current step
  description: string;
  highlight: Highlight;
}

// Graph-specific types
export type GraphNode = {
  id: string;
  x: number;
  y: number;
  heuristic?: number;
};

export type GraphEdge = {
  source: string;
  target: string;
  weight: number;
};

export type Graph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  adj: Record<string, { node: string, weight: number }[]>;
};
