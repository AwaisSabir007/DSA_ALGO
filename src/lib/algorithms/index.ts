import { bubbleSort } from './sorting/bubble-sort';
import { selectionSort } from './sorting/selection-sort';
import { insertionSort } from './sorting/insertion-sort';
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
    }
];

export const ALGORITHM_RUNNERS: { [key: string]: (data: any[]) => AlgorithmStep[] } = {
    'bubble-sort': bubbleSort,
    'selection-sort': selectionSort,
    'insertion-sort': insertionSort,
};

export const ALGORITHM_CATEGORIES = ALGORITHMS.reduce((acc, algo) => {
    if (!acc[algo.category]) {
        acc[algo.category] = [];
    }
    acc[algo.category].push(algo);
    return acc;
}, {} as Record<string, Algorithm[]>);
