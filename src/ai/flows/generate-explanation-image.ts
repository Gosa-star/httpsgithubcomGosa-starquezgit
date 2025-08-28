'use server';
/**
 * @fileOverview A flow that generates an image for a quiz question explanation.
 *
 * - generateExplanationImage - A function that takes a question and topic and returns an image URL.
 * - GenerateExplanationImageInput - The input type for the generateExplanationImage function.
 * - GenerateExplanationImageOutput - The return type for the generateExplanationImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExplanationImageInputSchema = z.object({
  question: z.string().describe('The quiz question text.'),
  topic: z.string().describe('The general topic of the quiz.'),
});
export type GenerateExplanationImageInput = z.infer<typeof GenerateExplanationImageInputSchema>;

const GenerateExplanationImageOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image.'),
});
export type GenerateExplanationImageOutput = z.infer<typeof GenerateExplanationImageOutputSchema>;

export async function generateExplanationImage(input: GenerateExplanationImageInput): Promise<GenerateExplanationImageOutput> {
    return generateExplanationImageFlow(input);
}

const generateExplanationImageFlow = ai.defineFlow(
  {
    name: 'generateExplanationImageFlow',
    inputSchema: GenerateExplanationImageInputSchema,
    outputSchema: GenerateExplanationImageOutputSchema,
  },
  async ({ question, topic }) => {
    const { media } = await ai.generate({
        model: 'googleai/gemini-2.0-flash-preview-image-generation',
        prompt: `Generate a simple, clear, and educational image that visually explains the answer to the following quiz question.
        The image should be safe for all audiences and directly relevant to the question's subject.
        Topic: ${topic}
        Question: "${question}"
        Focus on creating a high-quality, photorealistic or artistic illustration that aids understanding. Avoid text overlays.`,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
    });

    if (!media?.url) {
        throw new Error('Image generation failed to produce an output.');
    }

    return { imageUrl: media.url };
  }
);
