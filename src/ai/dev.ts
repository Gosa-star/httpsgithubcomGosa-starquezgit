import { config } from 'dotenv';
config();

import '@/ai/flows/generate-quiz-question.ts';
import '@/ai/flows/inject-humor-into-answers.ts';
import '@/ai/flows/get-study-recommendations.ts';
import '@/ai/flows/summarize-document.ts';
import '@/ai/flows/get-onboarding-suggestions.ts';
import '@/ai/flows/generate-explanation-image.ts';
