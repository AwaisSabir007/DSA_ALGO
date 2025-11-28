import type { AlgorithmStep } from '../types';

export function linearSearch(inputArray: number[], target: number | null): AlgorithmStep[] {
    const steps: AlgorithmStep[] = [];
    const arr = [...inputArray];
    const n = arr.length;

    const addStep = (
        arrayState: number[],
        comparing: number[],
        found: number[],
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
                discarded: [],
            },
        });
    };

    addStep(arr, [], [], 'initial', `Initial array. Searching for target value: ${target}.`);
    
    if (target === null) {
        addStep(arr, [], [], 'final', 'No target specified.');
        return steps;
    }

    for (let i = 0; i < n; i++) {
        addStep(arr, [i], [], 'compare', `Checking element at index ${i} (${arr[i]}).`);

        if (arr[i] === target) {
            addStep(arr, [], [i], 'found', `Target ${target} found at index ${i}.`);
            addStep(arr, [], [i], 'final', `Search finished. Target found.`);
            return steps;
        }
    }

    addStep(arr, [], [], 'not-found', `Target ${target} not found in the array.`);
    addStep(arr, [], [], 'final', `Search finished. Target not found.`);
    return steps;
}
