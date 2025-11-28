'use server';

/**
 * @fileOverview Explains steps in an algorithm's execution using AI.
 *
 * - algorithmStepExplainer - A function that takes the current state of an algorithm and returns a natural language explanation.
 * - AlgorithmStepExplainerInput - The input type for the algorithmStepExplainer function.
 * - AlgorithmStepExplainerOutput - The return type for the algorithmStepExplainer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AlgorithmStepExplainerInputSchema = z.object({
  algorithmName: z.string().describe('The name of the algorithm being executed.'),
  currentState: z.record(z.any()).describe('A JSON object representing the current state of the algorithm, including relevant variables and data structures.'),
  previousExplanation: z.string().optional().describe('The explanation from the previous step, if any.'),
});
export type AlgorithmStepExplainerInput = z.infer<typeof AlgorithmStepExplainerInputSchema>;

const AlgorithmStepExplainerOutputSchema = z.object({
  explanation: z.string().describe('A natural language explanation of the current step in the algorithm.'),
});
export type AlgorithmStepExplainerOutput = z.infer<typeof AlgorithmStepExplainerOutputSchema>;

export async function algorithmStepExplainer(input: AlgorithmStepExplainerInput): Promise<AlgorithmStepExplainerOutput> {
  return algorithmStepExplainerFlow(input);
}

const algorithmStepExplainerPrompt = ai.definePrompt({
  name: 'algorithmStepExplainerPrompt',
  input: {schema: z.object({
    algorithmName: z.string(),
    currentStateString: z.string(),
    previousExplanation: z.string().optional(),
  })},
  output: {schema: AlgorithmStepExplainerOutputSchema},
  prompt: `You are an expert computer science tutor, skilled at explaining algorithms in simple terms.

  The user is running the '{{algorithmName}}' algorithm, and this is the current state:
  \`\`\`json
  {{{currentStateString}}}
  \`\`\`

  Previous explanation: {{previousExplanation}}

  Explain the current step of the algorithm in a way that is easy to understand. Focus on what the algorithm is trying to achieve in this step, and why it is taking the actions it is.
  If the purpose of this step is not obvious, make an educated guess as to what it might be, and if that guess is speculative, then be sure to flag this as uncertain.  Be concise.
  Aim for a single sentence, but if that is not possible, use two sentences.
  Do not talk about the Javascript code - the user does not care about that.
  Assume the user is relatively familiar with the algorithm, but is not necessarily an expert.
  Use "we" to refer to the explanation.
  For instance, if we are comparing items in a sort, say "Here, we are comparing these two items to see which is bigger."

  Explanation: `,
});

const algorithmStepExplainerFlow = ai.defineFlow(
  {
    name: 'algorithmStepExplainerFlow',
    inputSchema: AlgorithmStepExplainerInputSchema,
    outputSchema: AlgorithmStepExplainerOutputSchema,
  },
  async (input) => {
    const {output} = await algorithmStepExplainerPrompt({
      ...input,
      currentStateString: JSON.stringify(input.currentState, null, 2),
    });
    return output!;
  }
);
