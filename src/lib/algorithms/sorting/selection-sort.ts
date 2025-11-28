import type { AlgorithmStep } from '../types';

export function selectionSort(inputArray: number[]): AlgorithmStep[] {
    const steps: AlgorithmStep[] = [];
    const arr = [...inputArray];
    const n = arr.length;
    const sortedIndices = new Set<number>();

    const addStep = (
        arrayState: number[],
        comparing: number[],
        swapping: number[],
        action: string,
        description: string,
        min?: number
    ) => {
        steps.push({
            state: { array: [...arrayState] },
            action,
            description,
            highlight: {
                comparing: [...comparing],
                swapping: [...swapping],
                sorted: [...sortedIndices],
                min: min !== undefined ? [min] : [],
            },
        });
    };

    addStep(arr, [], [], 'initial', 'Initial state of the array.');

    for (let i = 0; i < n - 1; i++) {
        let min_idx = i;
        addStep(arr, [], [], 'partition', `Finding minimum for unsorted part starting at index ${i}.`, min_idx);

        for (let j = i + 1; j < n; j++) {
            addStep(arr, [j, min_idx], [], 'compare', `Comparing ${arr[j]} with current minimum ${arr[min_idx]}.`, min_idx);
            if (arr[j] < arr[min_idx]) {
                const old_min_idx = min_idx;
                min_idx = j;
                addStep(arr, [j, old_min_idx], [], 'update-min', `Found new minimum: ${arr[min_idx]}.`, min_idx);
            }
        }

        if (min_idx !== i) {
            const swapDescription = `Swapping minimum element ${arr[min_idx]} with the first element of the unsorted part ${arr[i]}.`;
            [arr[i], arr[min_idx]] = [arr[min_idx], arr[i]];
            addStep(arr, [], [i, min_idx], 'swap', swapDescription);
        }
        
        sortedIndices.add(i);
        addStep(arr, [], [], 'partition', `Element ${arr[i]} is now in its sorted position.`);
    }
    
    // Add the last element to sorted
    sortedIndices.add(n-1);
    for (let k = 0; k < n; k++) {
        sortedIndices.add(k);
    }
    addStep(arr, [], [], 'final', 'The array is now fully sorted.');

    return steps;
}
