import { BrainCircuit, Download } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <BrainCircuit className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold">QuizWiz</h1>
        </Link>
        <nav>
          <Link href="/quiz">
            <Button variant="outline">Back to Quiz</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-grow container mx-auto px-4 sm:px-6 py-12">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
            About QuizWiz
          </h2>
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground">
            QuizWiz is an intelligent quiz platform designed to make learning engaging, personalized, and fun. Our mission is to leverage the power of artificial intelligence to create a limitless learning experience for everyone.
          </p>
        </div>

        <div className="mt-16 grid md:grid-cols-2 gap-12 items-center">
          <div className="rounded-lg overflow-hidden shadow-2xl">
            <Image
              src="https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400.png"
              alt="Team working on QuizWiz"
              width={600}
              height={400}
              className="w-full h-auto object-cover"
              data-ai-hint="team collaboration"
            />
          </div>
          <div>
            <h3 className="text-3xl sm:text-4xl font-bold">Our Story</h3>
            <p className="mt-4 text-lg text-muted-foreground">
              Founded on the principle that knowledge should be accessible and enjoyable, QuizWiz started as a small project to explore the capabilities of AI in education. It has since grown into a robust platform that helps students, professionals, and lifelong learners test and expand their knowledge on any subject imaginable.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
            <h3 className="text-3xl sm:text-4xl font-bold">Get the App</h3>
             <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Take your learning on the go. Download the QuizWiz app for a seamless mobile experience.
            </p>
            <div className="mt-8 flex justify-center gap-4">
                <Button size="lg" variant="outline" disabled>
                    <Download className="mr-2 h-5 w-5"/> App Store
                </Button>
                <Button size="lg" variant="outline" disabled>
                   <Download className="mr-2 h-5 w-5"/> Google Play
                </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">(Coming Soon)</p>
        </div>
      </main>

      <footer className="bg-secondary/50">
        <div className="container mx-auto px-4 sm:px-6 py-6 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} QuizWiz. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
