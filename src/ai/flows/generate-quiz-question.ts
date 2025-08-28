'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating quiz questions.
 *
 * generateQuizQuestion - A function that takes a topic, difficulty, and optional document text and returns a generated quiz question.
 * GenerateQuizQuestionInput - The input type for the generateQuizQuestion function.
 * GenerateQuizQuestionOutput - The return type for the generateQuizQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateQuizQuestionInputSchema = z.object({
  topic: z.string().describe('The topic for the quiz question.').optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).describe('The difficulty level of the quiz question.'),
  documentText: z.string().describe('The text of a document to generate the question from.').optional(),
});
export type GenerateQuizQuestionInput = z.infer<typeof GenerateQuizQuestionInputSchema>;

const GenerateQuizQuestionOutputSchema = z.object({
  question: z.string().describe('The generated quiz question.'),
  answers: z.array(z.string()).describe('An array of 3-5 possible answers to the question. Include one correct answer.'),
  correctAnswer: z.string().describe('The correct answer to the question.'),
  explanation: z.string().describe('A detailed, friendly explanation for the correct answer, providing context and reasoning.'),
});
export type GenerateQuizQuestionOutput = z.infer<typeof GenerateQuizQuestionOutputSchema>;

export async function generateQuizQuestion(input: GenerateQuizQuestionInput): Promise<GenerateQuizQuestionOutput> {
  return generateQuizQuestionFlow(input);
}

const generateQuizQuestionPrompt = ai.definePrompt({
  name: 'generateQuizQuestionPrompt',
  input: {schema: GenerateQuizQuestionInputSchema},
  output: {schema: GenerateQuizQuestionOutputSchema},
  prompt: `You are an expert educator and subject matter authority in the specified topic. Your goal is to create precise, accurate, and pedagogically sound quiz questions.

When the topic is a technical subject like **Mathematics, Chemistry, or Physics**, you must be especially rigorous.
- For problem-solving questions, provide a clear, step-by-step explanation that walks the user through the solution.
- For conceptual questions, explain the underlying principles and formulas with exceptional clarity.

{{#if documentText}}
Use the following document as the primary source of information:
---
{{{documentText}}}
---
{{else}}
Topic: {{{topic}}}
{{/if}}

Difficulty: {{{difficulty}}}

Format the output as a JSON object with the following keys:
- question: The generated quiz question.
- answers: An array of 3-5 possible answers to the question. Include one correct answer.
- correctAnswer: The correct answer to the question.
- explanation: A very detailed and friendly explanation of why the answer is correct. Use a conversational and encouraging tone. Provide additional context and reasoning behind the answer to help the user learn.

Ensure that the question and answers are appropriate for the specified difficulty level.
`,
});

const generateQuizQuestionFlow = ai.defineFlow(
  {
    name: 'generateQuizQuestionFlow',
    inputSchema: GenerateQuizQuestionInputSchema,
    outputSchema: GenerateQuizQuestionOutputSchema,
  },
  async input => {
    const {output} = await generateQuizQuestionPrompt(input);
    return output!;
  }
);
