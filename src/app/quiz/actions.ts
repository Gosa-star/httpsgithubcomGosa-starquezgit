'use server';

import type { GenerateQuizQuestionOutput } from '@/ai/flows/generate-quiz-question';

const QUIZZES_COLLECTION = 'quizzes';

export type QuizCache = {
    id: string;
    topic: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    questions: GenerateQuizQuestionOutput[];
    createdAt: Date;
}
