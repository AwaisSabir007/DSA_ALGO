import { bubbleSort } from './sorting/bubble-sort';
import type { Algorithm, AlgorithmStep } from './types';

export const ALGORITHMS: Algorithm[] = [
    {
        id: 'bubble-sort',
        name: 'Bubble Sort',
        category: 'sorting',
        description: 'A simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    },
];

export const ALGORITHM_RUNNERS: { [key: string]: (data: any[]) => AlgorithmStep[] } = {
    'bubble-sort': bubbleSort,
};

export const ALGORITHM_CATEGORIES = ALGORITHMS.reduce((acc, algo) => {
    if (!acc[algo.category]) {
        acc[algo.category] = [];
    }
    acc[algo.category].push(algo);
    return acc;
}, {} as Record<string, Algorithm[]>);
