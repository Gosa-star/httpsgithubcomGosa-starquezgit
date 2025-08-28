'use server';
/**
 * @fileOverview A flow that provides quiz topic suggestions based on user onboarding data.
 *
 * - getOnboardingSuggestions - A function that returns topic suggestions.
 * - GetOnboardingSuggestionsInput - The input type for the getOnboardingSuggestions function.
 * - GetOnboardingSuggestionsOutput - The return type for the getOnboardingSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetOnboardingSuggestionsInputSchema = z.object({
  educationLevel: z.string().describe('The user\'s education level (e.g., High School, University).'),
  country: z.string().describe('The user\'s country.'),
});
export type GetOnboardingSuggestionsInput = z.infer<typeof GetOnboardingSuggestionsInputSchema>;

const GetOnboardingSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of 5-10 quiz topic suggestions.'),
});
export type GetOnboardingSuggestionsOutput = z.infer<typeof GetOnboardingSuggestionsOutputSchema>;

export async function getOnboardingSuggestions(input: GetOnboardingSuggestionsInput): Promise<GetOnboardingSuggestionsOutput> {
  return getOnboardingSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getOnboardingSuggestionsPrompt',
  input: {schema: GetOnboardingSuggestionsInputSchema},
  output: {schema: GetOnboardingSuggestionsOutputSchema},
  prompt: `You are an expert in creating educational content.
  Based on the user's education level and country, generate a list of 5-10 engaging and relevant quiz topics.

  Education Level: {{{educationLevel}}}
  Country: {{{country}}}

  Provide a diverse list of topics that would be interesting for someone with this background.
  `,
});

const getOnboardingSuggestionsFlow = ai.defineFlow(
  {
    name: 'getOnboardingSuggestionsFlow',
    inputSchema: GetOnboardingSuggestionsInputSchema,
    outputSchema: GetOnboardingSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
