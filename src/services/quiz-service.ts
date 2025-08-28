'use client';

import type { GenerateQuizQuestionOutput } from '@/ai/flows/generate-quiz-question';

const LOCAL_PINNED_QUESTIONS_KEY = 'local-pinned-questions';

export type PinnedQuestion = GenerateQuizQuestionOutput & { 
    id: string;
    explanationImageUrl?: string;
};

// --- Client-side localStorage functions for local (private) pins ---

export async function getLocalPinnedQuestions(): Promise<PinnedQuestion[]> {
    if (typeof window === 'undefined') return [];
    try {
        const localData = window.localStorage.getItem(LOCAL_PINNED_QUESTIONS_KEY);
        return localData ? JSON.parse(localData) : [];
    } catch (error) {
        console.error("Error getting local pinned questions: ", error);
        return [];
    }
}

export async function addLocalPinnedQuestion(question: Omit<PinnedQuestion, 'id'>): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    try {
        const localQuestions = await getLocalPinnedQuestions();
        const newId = new Date().toISOString() + Math.random();
        const newQuestion = { ...question, id: newId };
        const updatedQuestions = [...localQuestions, newQuestion];
        window.localStorage.setItem(LOCAL_PINNED_QUESTIONS_KEY, JSON.stringify(updatedQuestions));
        return newId;
    } catch (error) {
        console.error("Error adding local pinned question: ", error);
        return null;
    }
}

export async function removeLocalPinnedQuestion(questionId: string): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
        let localQuestions = await getLocalPinnedQuestions();
        localQuestions = localQuestions.filter(q => q.id !== questionId);
        window.localStorage.setItem(LOCAL_PINNED_QUESTIONS_KEY, JSON.stringify(localQuestions));
    } catch (error) {
        console.error("Error removing local pinned question: ", error);
    }
}

export async function clearLocalPinnedQuestions(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.removeItem(LOCAL_PINNED_QUESTIONS_KEY);
    } catch (error) {
        console.error("Error clearing local pinned questions: ", error);
    }
}
