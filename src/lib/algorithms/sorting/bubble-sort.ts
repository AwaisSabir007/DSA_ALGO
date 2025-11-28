import type { AlgorithmStep } from '../types';

export function bubbleSort(inputArray: number[]): AlgorithmStep[] {
    const steps: AlgorithmStep[] = [];
    const arr = [...inputArray];
    const n = arr.length;
    
    const sortedIndices = new Set<number>();

    const addStep = (
        arrayState: number[], 
        comparing: number[], 
        swapping: number[],
        action: string,
        description: string
    ) => {
        steps.push({
            state: { array: [...arrayState] },
            action,
            description,
            highlight: {
                comparing: [...comparing],
                swapping: [...swapping],
                sorted: [...sortedIndices],
            },
        });
    };

    // Initial state
    addStep(arr, [], [], 'initial', 'Initial state of the array.');

    for (let i = 0; i < n - 1; i++) {
        let hasSwapped = false;
        for (let j = 0; j < n - i - 1; j++) {
            // Comparing
            addStep(arr, [j, j + 1], [], 'compare', `Comparing elements at index ${j} (${arr[j]}) and ${j + 1} (${arr[j+1]}).`);

            if (arr[j] > arr[j + 1]) {
                hasSwapped = true;
                // Swapping
                const swapDescription = `Swapping elements at index ${j} (${arr[j]}) and ${j + 1} (${arr[j+1]}).`;
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                addStep(arr, [], [j, j + 1], 'swap', swapDescription);
            }
        }
        sortedIndices.add(n - 1 - i);
        // Add step to show the new sorted element
        addStep(arr, [], [], 'partition', `Element ${arr[n - 1 - i]} is now in its sorted position.`);

        if (!hasSwapped) {
            // Array is sorted, fill up sortedIndices
            for (let k = 0; k < n; k++) {
                sortedIndices.add(k);
            }
            break;
        }
    }
    
    // Ensure all indices are marked as sorted at the end
    for (let k = 0; k < n; k++) {
        sortedIndices.add(k);
    }
    addStep(arr, [], [], 'final', 'The array is now fully sorted.');

    return steps;
}
