import { bubbleSort } from './sorting/bubble-sort';
import { selectionSort } from './sorting/selection-sort';
import { insertionSort } from './sorting/insertion-sort';
import { linearSearch } from './searching/linear-search';
import { binarySearch } from './searching/binary-search';
import { bfs } from './graph/bfs';
import { dfs } from './graph/dfs';
import { ucs } from './graph/ucs';
import { dls } from './graph/dls';
import { bidirectional } from './graph/bidirectional';
import { greedy } from './graph/greedy';
import type { Algorithm, AlgorithmStep } from './types';

export const ALGORITHMS: Algorithm[] = [
    {
        id: 'bubble-sort',
        name: 'Bubble Sort',
        category: 'sorting',
        description: 'A simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    },
    {
        id: 'selection-sort',
        name: 'Selection Sort',
        category: 'sorting',
        description: 'A simple sorting algorithm that repeatedly finds the minimum element from the unsorted part and puts it at the beginning.',
    },
    {
        id: 'insertion-sort',
        name: 'Insertion Sort',
        category: 'sorting',
        description: 'A simple sorting algorithm that builds the final sorted array one item at a time.',
    },
    {
        id: 'linear-search',
        name: 'Linear Search',
        category: 'searching',
        description: 'A simple searching algorithm that sequentially checks each element of the list until a match is found or the whole list has been searched.',
    },
    {
        id: 'binary-search',
        name: 'Binary Search',
        category: 'searching',
        description: 'An efficient searching algorithm that finds the position of a target value within a sorted array. It compares the target value to the middle element of the array.',
    },
    {
        id: 'bfs',
        name: 'Breadth-First Search',
        category: 'graph',
        description: 'A graph traversal algorithm that explores all of the neighbor nodes at the present depth prior to moving on to the nodes at the next depth level.',
    },
    {
        id: 'dfs',
        name: 'Depth-First Search',
        category: 'graph',
        description: 'A graph traversal algorithm that explores as far as possible along each branch before backtracking.',
    },
    {
        id: 'ucs',
        name: 'Uniform Cost Search',
        category: 'graph',
        description: 'A graph traversal algorithm that finds the least-cost path from a source to a destination. It explores the node with the lowest path cost first.',
    },
    {
        id: 'dls',
        name: 'Depth-Limited Search',
        category: 'graph',
        description: 'A graph traversal algorithm that explores as far as possible along each branch up to a specified depth limit before backtracking.',
    },
    {
        id: 'bidirectional-search',
        name: 'Bidirectional Search',
        category: 'graph',
        description: 'A search algorithm that runs two simultaneous searches—one forward from the initial state and one backward from the goal—stopping when the two meet.'
    },
    {
        id: 'greedy-bfs',
        name: 'Greedy Best-First Search',
        category: 'graph',
        description: 'An informed search algorithm that expands the node that is estimated to be closest to the goal, according to a specified heuristic.'
    }
];

export const ALGORITHM_RUNNERS: { [key: string]: (data: any, target?: any, limit?: any) => AlgorithmStep[] } = {
    'bubble-sort': bubbleSort,
    'selection-sort': selectionSort,
    'insertion-sort': insertionSort,
    'linear-search': linearSearch,
    'binary-search': binarySearch,
    'bfs': bfs,
    'dfs': dfs,
    'ucs': ucs,
    'dls': dls,
    'bidirectional-search': bidirectional,
    'greedy-bfs': greedy,
};

export const ALGORITHM_CATEGORIES = ALGORITHMS.reduce((acc, algo) => {
    if (!acc[algo.category]) {
        acc[algo.category] = [];
    }
    acc[algo.category].push(algo);
    return acc;
}, {} as Record<string, Algorithm[]>);
