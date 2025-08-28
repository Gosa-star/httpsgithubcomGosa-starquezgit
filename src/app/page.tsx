import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BrainCircuit, Languages, Smile, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { UserButton } from "@/components/user-button";


export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <BrainCircuit className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold">QuizWiz</h1>
        </Link>
        <nav className="flex items-center gap-4">
           <Link href="/about" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            About
          </Link>
          <Suspense fallback={<div className="h-10 w-24 rounded-md bg-muted animate-pulse" />}>
            <UserButton />
          </Suspense>
        </nav>
      </header>

      <main className="flex-grow">
        <section className="relative container mx-auto px-4 sm:px-6 py-20 md:py-32 text-center">
            <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
             <div className="absolute top-0 left-0 -z-10 h-64 w-64 bg-primary/20 blur-3xl rounded-full"></div>
             <div className="absolute bottom-0 right-0 -z-10 h-64 w-64 bg-accent/20 blur-3xl rounded-full"></div>

          <div className="max-w-4xl mx-auto">
             <div className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary mb-4">
               An AI-Powered Quiz Experience
             </div>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
              The Ultimate AI Quiz Generator
            </h2>
            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Challenge yourself with endless questions on any topic, generate quizzes from your own documents, and even add a dash of humor!
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="/quiz">
                <Button size="lg" className="text-lg w-full sm:w-auto">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="lg" variant="outline" className="text-lg w-full sm:w-auto">
                  Sign Up for Free
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section id="features" className="bg-secondary/50 py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <h3 className="text-3xl sm:text-4xl font-bold">Why You&apos;ll Love QuizWiz</h3>
              <p className="mt-3 max-w-2xl mx-auto text-md sm:text-lg text-muted-foreground">
                Discover the features that make learning and testing your knowledge fun and effective.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="text-center transform hover:scale-105 transition-transform duration-300">
                <CardHeader>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <BrainCircuit className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="mt-4">AI-Powered Questions</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Never run out of questions. Our AI generates unique and challenging quizzes on any topic you can imagine.</p>
                </CardContent>
              </Card>
              <Card className="text-center transform hover:scale-105 transition-transform duration-300">
                <CardHeader>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Languages className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Generate from Document</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Upload your own study materials or any text document and let our AI create a custom quiz for you.</p>
                </CardContent>
              </Card>
              <Card className="text-center transform hover:scale-105 transition-transform duration-300">
                <CardHeader>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Smile className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="mt-4">Humor Mode</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Inject some fun into your learning! Get witty and surprising answer options to spice up your quiz.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        
        <section className="container mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h3 className="text-3xl sm:text-4xl font-bold">Ready to Test Your Knowledge?</h3>
                    <p className="mt-4 text-lg text-muted-foreground">
                        Whether you&apos;re studying for an exam, learning a new skill, or just looking for a fun challenge, QuizWiz has you covered.
                    </p>
                    <div className="mt-8">
                        <Link href="/quiz">
                            <Button size="lg" className="text-lg">Start a Quiz Now</Button>
                        </Link>
                    </div>
                </div>
                <div className="rounded-lg overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300">
                     <Image
                        src="https://img-wrapper.vercel.app/image?url=https://img-wrapper.vercel.app/image?url=https://placehold.co/600x400.png"
                        alt="Quiz Interface Preview"
                        width={600}
                        height={400}
                        className="w-full h-auto object-cover"
                        data-ai-hint="quiz interface"
                    />
                </div>
            </div>
        </section>
      </main>

      <footer className="bg-secondary/50">
        <div className="container mx-auto px-4 sm:px-6 py-6 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} QuizWiz. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
