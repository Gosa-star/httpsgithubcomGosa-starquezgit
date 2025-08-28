'use server';
/**
 * @fileOverview A flow that injects humor and surprise into quiz answer options.
 *
 * - injectHumorIntoAnswers - A function that injects humor into answer options.
 * - InjectHumorIntoAnswersInput - The input type for the injectHumorIntoAnswers function.
 * - InjectHumorIntoAnswersOutput - The return type for the injectHumorIntoAnswers function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InjectHumorIntoAnswersInputSchema = z.object({
  questionText: z.string().describe('The text of the quiz question.'),
  answerOptions: z.array(z.string()).describe('The original answer options.'),
});
export type InjectHumorIntoAnswersInput = z.infer<typeof InjectHumorIntoAnswersInputSchema>;

const InjectHumorIntoAnswersOutputSchema = z.object({
  humorousAnswerOptions: z.array(z.string()).describe('The answer options with injected humor and surprise.'),
});
export type InjectHumorIntoAnswersOutput = z.infer<typeof InjectHumorIntoAnswersOutputSchema>;

export async function injectHumorIntoAnswers(input: InjectHumorIntoAnswersInput): Promise<InjectHumorIntoAnswersOutput> {
  return injectHumorIntoAnswersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'injectHumorIntoAnswersPrompt',
  input: {schema: InjectHumorIntoAnswersInputSchema},
  output: {schema: InjectHumorIntoAnswersOutputSchema},
  prompt: `You are a creative writer who specializes in injecting humor and surprise into text.

  Given a quiz question and its answer options, your goal is to rewrite the answer options to be more humorous and surprising.
  Maintain the correctness of the correct answer while making the other options funny and unexpected.

  Question: {{{questionText}}}
  Original Answer Options:
  {{#each answerOptions}}- {{{this}}}
  {{/each}}

  Humorous Answer Options:`, // Ensure output matches the schema
});

const injectHumorIntoAnswersFlow = ai.defineFlow(
  {
    name: 'injectHumorIntoAnswersFlow',
    inputSchema: InjectHumorIntoAnswersInputSchema,
    outputSchema: InjectHumorIntoAnswersOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
