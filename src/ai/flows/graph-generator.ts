'use server';

/**
 * @fileOverview Generates graph data from a natural language description and/or an image.
 *
 * - generateGraph - A function that takes a text description and/or an image and returns structured graph data.
 * - GenerateGraphInput - The input type for the function.
 * - GenerateGraphOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateGraphInputSchema = z.object({
  description: z.string().describe('A natural language description of a graph, including its nodes and connections (edges).'),
  imageDataUri: z.string().optional().describe("An image of a graph or its description, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type GenerateGraphInput = z.infer<typeof GenerateGraphInputSchema>;

const GenerateGraphOutputSchema = z.object({
  nodes: z.string().describe('A JSON string representing an array of graph nodes. Each node should have an id (string), x (number), and y (number). Heuristics are optional. Example: \'[{"id": "A", "x": 250, "y": 50, "heuristic": 10}, ...]\''),
  edges: z.string().describe('A JSON string representing an array of graph edges. Each edge should have a source (string), target (string), and weight (number). Example: \'[{"source": "A", "target": "B", "weight": 5}, ...]\''),
});
export type GenerateGraphOutput = z.infer<typeof GenerateGraphOutputSchema>;

export async function generateGraph(input: GenerateGraphInput): Promise<GenerateGraphOutput> {
  return generateGraphFlow(input);
}

const generateGraphPrompt = ai.definePrompt({
  name: 'generateGraphPrompt',
  input: { schema: GenerateGraphInputSchema },
  output: { schema: GenerateGraphOutputSchema },
  prompt: `You are an expert in graph theory and data structures. Your task is to convert a natural language description and/or an image of a graph into a specific JSON format.

The user will provide a description and/or an image. You must generate two JSON strings: one for the nodes and one for the edges.

**Nodes JSON Format:**
- An array of objects.
- Each object must have:
  - "id": A unique string identifier for the node (e.g., "V1", "V2").
  - "x": A number for the horizontal position (between 0 and 500).
  - "y": A number for the vertical position (between 0 and 300).
- **Layout Logic**: Distribute nodes hierarchically (top-to-bottom) if the structure is tree-like. Avoid overlapping.
- If the goal is specified or heuristics are mentioned, calculate a heuristic for each node (e.g., estimated distance to goal) and add a "heuristic" property.

**Edges JSON Format:**
- An array of objects.
- Each object must have:
  - "source": The "id" of the starting node.
  - "target": The "id" of the ending node.
  - "weight": A number representing the cost/distance. Default to 1 if not specified.

**User Description:**
"{{{description}}}"

{{#if imageDataUri}}
**User Image:**
{{media url=imageDataUri}}
{{/if}}

Analyze the text and image carefully. Identify all nodes and their connections. Return only the two JSON strings.`,
});

const generateGraphFlow = ai.defineFlow(
  {
    name: 'generateGraphFlow',
    inputSchema: GenerateGraphInputSchema,
    outputSchema: GenerateGraphOutputSchema,
  },
  async (input) => {
    // Using a multimodal model to handle potential image input
    const { output } = await generateGraphPrompt(input);
    return output!;
  }
);
