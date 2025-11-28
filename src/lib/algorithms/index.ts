import { bubbleSort } from './sorting/bubble-sort';
import { selectionSort } from './sorting/selection-sort';
import { insertionSort } from './sorting/insertion-sort';
import { linearSearch } from './searching/linear-search';
import { binarySearch } from './searching/binary-search';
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
    }
];

export const ALGORITHM_RUNNERS: { [key: string]: (data: any[], target?: any) => AlgorithmStep[] } = {
    'bubble-sort': bubbleSort,
    'selection-sort': selectionSort,
    'insertion-sort': insertionSort,
    'linear-search': linearSearch,
    'binary-search': binarySearch,
};

export const ALGORITHM_CATEGORIES = ALGORITHMS.reduce((acc, algo) => {
    if (!acc[algo.category]) {
        acc[algo.category] = [];
    }
    acc[algo.category].push(algo);
    return acc;
}, {} as Record<string, Algorithm[]>);
