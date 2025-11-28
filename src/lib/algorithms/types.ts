export type AlgorithmCategory = "sorting" | "searching" | "tree" | "graph";

export interface Algorithm {
  id: string;
  name: string;
  category: AlgorithmCategory;
  description: string;
}

export interface AlgorithmState {
  [key: string]: any;
}

export type Highlight = {
  [key: string]: number[] | readonly number[];
};

export interface AlgorithmStep {
  state: AlgorithmState;
  // A machine-readable description of the action (e.g., 'compare', 'swap')
  action: string;
  // A human-readable description of the current step
  description: string;
  highlight: Highlight;
}
