import type { AlgorithmStep } from '../types';

export function insertionSort(inputArray: number[]): AlgorithmStep[] {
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

    addStep(arr, [], [], 'initial', 'Initial state of the array.');
    sortedIndices.add(0);
    addStep(arr, [], [], 'partition', 'Assume the first element is sorted.');

    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        
        addStep(arr, [i], [], 'select', `Select element ${key} to insert into the sorted portion.`);

        while (j >= 0 && arr[j] > key) {
            addStep(arr, [j, i], [], 'compare', `Comparing ${key} with ${arr[j]}. Since ${arr[j]} > ${key}, shift ${arr[j]} to the right.`);
            arr[j + 1] = arr[j];
            addStep(arr, [], [j, j + 1], 'swap', `Shift ${arr[j]} from index ${j} to ${j+1}.`);
            j = j - 1;
        }
        arr[j + 1] = key;
        addStep(arr, [], [j + 1], 'insert', `Insert ${key} at index ${j + 1}.`);
        
        for(let k = 0; k <= i; k++) {
            sortedIndices.add(k);
        }
        addStep(arr, [], [], 'partition', `The first ${i+1} elements are now sorted.`);
    }

    for (let k = 0; k < n; k++) {
        sortedIndices.add(k);
    }
    addStep(arr, [], [], 'final', 'The array is now fully sorted.');

    return steps;
}
