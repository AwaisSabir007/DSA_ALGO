import type { AlgorithmStep } from '../types';

export function binarySearch(inputArray: number[], target: number | null): AlgorithmStep[] {
    const steps: AlgorithmStep[] = [];
    const arr = [...inputArray].sort((a, b) => a - b);
    const n = arr.length;
    
    let low = 0;
    let high = n - 1;
    const discarded = new Set<number>();

    const addStep = (
        arrayState: number[],
        comparing: number[],
        found: number[],
        range: number[],
        action: string,
        description: string
    ) => {
        steps.push({
            state: { array: [...arrayState], target },
            action,
            description,
            highlight: {
                comparing,
                found,
                discarded: [...discarded],
                range
            },
        });
    };

    addStep(arr, [], [], [low, high], 'initial', 'Binary Search requires a sorted array. The input has been sorted.');

    if (target === null) {
        addStep(arr, [], [], [low, high], 'final', 'No target specified.');
        return steps;
    }

    while (low <= high) {
        let mid = Math.floor(low + (high - low) / 2);

        addStep(arr, [mid], [], [low, high], 'compare', `Comparing target ${target} with middle element at index ${mid} (${arr[mid]}).`);

        if (arr[mid] === target) {
            addStep(arr, [], [mid], [low, high], 'found', `Target ${target} found at index ${mid}.`);
            addStep(arr, [], [mid], [low, high], 'final', `Search finished. Target found.`);
            return steps;
        }

        if (arr[mid] < target) {
            const discardDescription = `Middle element ${arr[mid]} is less than target ${target}. Discarding the left half.`;
            for (let i = low; i <= mid; i++) discarded.add(i);
            low = mid + 1;
            addStep(arr, [], [], [low, high], 'partition', discardDescription);
        } else {
            const discardDescription = `Middle element ${arr[mid]} is greater than target ${target}. Discarding the right half.`;
            for (let i = mid; i <= high; i++) discarded.add(i);
            high = mid - 1;
            addStep(arr, [], [], [low, high], 'partition', discardDescription);
        }
    }

    addStep(arr, [], [], [low, high], 'not-found', `Target ${target} not found in the array.`);
    addStep(arr, [], [], [low, high], 'final', `Search finished. Target not found.`);
    return steps;
}
