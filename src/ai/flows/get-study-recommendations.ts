'use server';
/**
 * @fileOverview A flow that analyzes a user's quiz history and provides study recommendations.
 *
 * - getStudyRecommendations - A function that provides study recommendations based on quiz history.
 * - GetStudyRecommendationsInput - The input type for the getStudyRecommendations function.
 * - GetStudyRecommendationsOutput - The return type for the getStudyRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuestionSchema = z.object({
  question: z.string(),
  answers: z.array(z.string()),
  correctAnswer: z.string(),
  explanation: z.string(),
});

const QuizHistoryEntrySchema = z.object({
  id: z.string(),
  topic: z.string(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  score: z.number(),
  numberOfQuestions: z.number(),
  date: z.string(),
  questions: z.array(QuestionSchema),
});

const GetStudyRecommendationsInputSchema = z.array(QuizHistoryEntrySchema);
export type GetStudyRecommendationsInput = z.infer<typeof GetStudyRecommendationsInputSchema>;

const GetStudyRecommendationsOutputSchema = z.object({
  recommendations: z.string().describe('A markdown-formatted string with study recommendations.'),
});
export type GetStudyRecommendationsOutput = z.infer<typeof GetStudyRecommendationsOutputSchema>;


export async function getStudyRecommendations(input: GetStudyRecommendationsInput): Promise<GetStudyRecommendationsOutput> {
  return getStudyRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getStudyRecommendationsPrompt',
  input: {schema: z.object({ history: GetStudyRecommendationsInputSchema })},
  output: {schema: GetStudyRecommendationsOutputSchema},
  prompt: `You are a helpful and encouraging study coach.
  Your goal is to analyze the user's quiz history to identify their strengths and weaknesses and provide actionable study recommendations.

  Analyze the following quiz history data:
  ---
  {{{json history}}}
  ---

  Based on your analysis, provide a set of study recommendations.
  - Identify topics or difficulty levels where the user is struggling.
  - Suggest specific concepts or areas to focus on for improvement.
  - Be positive and encouraging.
  - Format the output as a markdown string. Use headings, lists, and bold text to make it easy to read.
  - Start with a friendly and encouraging opening.
  - Conclude with a motivational closing statement.
  `,
});


const getStudyRecommendationsFlow = ai.defineFlow(
  {
    name: 'getStudyRecommendationsFlow',
    inputSchema: GetStudyRecommendationsInputSchema,
    outputSchema: GetStudyRecommendationsOutputSchema,
  },
  async (history) => {
    const {output} = await prompt({ history });
    return output!;
  }
);
