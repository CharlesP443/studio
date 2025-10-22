'use server';
/**
 * @fileOverview Summarizes the key objects in an image.
 *
 * - summarizeKeyObjects - A function that takes an image data URI and returns a list of key objects detected in the image.
 * - SummarizeKeyObjectsInput - The input type for the summarizeKeyObjects function.
 * - SummarizeKeyObjectsOutput - The return type for the summarizeKeyObjects function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeKeyObjectsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type SummarizeKeyObjectsInput = z.infer<typeof SummarizeKeyObjectsInputSchema>;

const SummarizeKeyObjectsOutputSchema = z.object({
  keyObjects: z
    .array(z.string())
    .describe('A list of key objects detected in the image.'),
});
export type SummarizeKeyObjectsOutput = z.infer<typeof SummarizeKeyObjectsOutputSchema>;

export async function summarizeKeyObjects(input: SummarizeKeyObjectsInput): Promise<SummarizeKeyObjectsOutput> {
  return summarizeKeyObjectsFlow(input);
}

const summarizeKeyObjectsPrompt = ai.definePrompt({
  name: 'summarizeKeyObjectsPrompt',
  input: {schema: SummarizeKeyObjectsInputSchema},
  output: {schema: SummarizeKeyObjectsOutputSchema},
  prompt: `You are an AI expert in image analysis. Your task is to identify and list the key objects detected in the uploaded image.

Image: {{media url=photoDataUri}}

List the key objects in the image:
`,
});

const summarizeKeyObjectsFlow = ai.defineFlow(
  {
    name: 'summarizeKeyObjectsFlow',
    inputSchema: SummarizeKeyObjectsInputSchema,
    outputSchema: SummarizeKeyObjectsOutputSchema,
  },
  async input => {
    const {output} = await summarizeKeyObjectsPrompt(input);
    return output!;
  }
);
