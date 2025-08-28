import { Quiz } from '@/components/quiz';

export default function QuizPage() {
  return (
    <main className="container mx-auto flex min-h-dvh flex-col items-center justify-center p-4">
      <div className="flex w-full max-w-2xl flex-col items-center justify-center text-center">
        <Quiz />
      </div>
    </main>
  );
}
