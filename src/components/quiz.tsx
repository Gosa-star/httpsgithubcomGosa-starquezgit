"use client";

import { useState, useEffect, useCallback } from 'react';
import { generateQuizQuestion, type GenerateQuizQuestionOutput } from '@/ai/flows/generate-quiz-question';
import { injectHumorIntoAnswers } from '@/ai/flows/inject-humor-into-answers';
import { getStudyRecommendations, type GetStudyRecommendationsInput } from '@/ai/flows/get-study-recommendations';
import { summarizeDocument } from '@/ai/flows/summarize-document';
import { generateExplanationImage } from '@/ai/flows/generate-explanation-image';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Loader2, Zap, Trophy, TimerIcon, FileText, Upload, X, History, Trash2, Eye, Download, Sparkles, CheckCircle2, XCircle, BrainCircuit, FileSearch, ArrowRight, Pin, PinOff, Bookmark, UserCheck, Youtube, Image as ImageIcon, ShieldAlert } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from 'next/link';
import Image from "next/image";
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { addLocalPinnedQuestion, getLocalPinnedQuestions, removeLocalPinnedQuestion, clearLocalPinnedQuestions, PinnedQuestion } from '@/services/quiz-service';


const DEFAULT_QUESTION_TIMER_SECONDS = 30;

type GameState = 'setup' | 'playing' | 'answered' | 'loading' | 'finished';
type Difficulty = 'beginner' | 'intermediate' | 'advanced';

type QuizHistoryEntry = GetStudyRecommendationsInput[number];

export function Quiz() {
  const { user } = useAuth();
  const [gameState, setGameState] = useState<GameState>('setup');
  const [topic, setTopic] = useState<string>('World History');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [humorMode, setHumorMode] = useState<boolean>(false);
  const [numberOfQuestions, setNumberOfQuestions] = useState<number>(5);
  const [questionTime, setQuestionTime] = useState<number>(DEFAULT_QUESTION_TIMER_SECONDS);
  const [documentText, setDocumentText] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);
  
  const [quiz, setQuiz] = useState<GenerateQuizQuestionOutput[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [customAnswer, setCustomAnswer] = useState<string>('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  const [score, setScore] = useState<number>(0);
  const [timer, setTimer] = useState<number>(questionTime);
  const [history, setHistory] = useState<QuizHistoryEntry[]>([]);
  const [pinnedQuestions, setPinnedQuestions] = useState<PinnedQuestion[]>([]);
  
  const [studyTips, setStudyTips] = useState<string | null>(null);
  const [isLoadingTips, setIsLoadingTips] = useState<boolean>(false);
  const [isLoadingPinned, setIsLoadingPinned] = useState(true);
  const [isPinning, setIsPinning] = useState(false);
  const [activeTab, setActiveTab] = useState('setup');
  const [hasSubscribed, setHasSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { toast } = useToast();

  const currentQuestion = quiz[currentQuestionIndex];
  
  useEffect(() => {
    try {
        const subscribed = localStorage.getItem('youtubeSubscribed');
        if (subscribed === 'true') {
            setHasSubscribed(true);
        }
    } catch (error) {
        console.warn("Could not access localStorage", error);
    }
  }, []);
  
  const handleSubscribeClick = () => {
    try {
        localStorage.setItem('youtubeSubscribed', 'true');
        setHasSubscribed(true);
        toast({ title: "Subscribed!", description: "Thanks for subscribing to our YouTube channel!" });
    } catch (error) {
        console.warn("Could not access localStorage", error);
    }
  };

  const fetchPinnedQuestions = useCallback(async () => {
    setIsLoadingPinned(true);
    const questions = await getLocalPinnedQuestions();
    setPinnedQuestions(questions);
    setIsLoadingPinned(false);
  }, []);

  useEffect(() => {
    if (activeTab === 'pinned') {
        fetchPinnedQuestions();
    }
  }, [fetchPinnedQuestions, activeTab]);


  const isCurrentQuestionPinned = currentQuestion ? pinnedQuestions.some(pq => pq.question === currentQuestion.question) : false;
  
  useEffect(() => {
    let storedHistory: string | null = null;
    if (user) {
      try {
        storedHistory = localStorage.getItem(`quizHistory_${user.uid}`);
      } catch (error) {
         console.error("Could not load history from localStorage", error);
      }
    }
    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, [user]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        setError(null);
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const text = e.target?.result as string;
            setDocumentText(text);
            setFileName(file.name);
            setSummary('');
          } catch(err: any) {
             setError(`Could not process the file: ${err.message}`);
             console.error(err);
          }
        };
        reader.onerror = (err) => {
            setError(`Could not read the file. Please ensure it is a valid text document.`);
            console.error(err);
        };
        reader.readAsText(file);
    }
  };
  
  const handleRemoveFile = () => {
    setDocumentText('');
    setFileName('');
    setSummary('');
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if(fileInput) fileInput.value = '';
    setError(null);
  };

  const handleSummarize = async () => {
    if (!documentText) return;
    setIsSummarizing(true);
    setError(null);
    try {
      const result = await summarizeDocument({ documentText });
      setSummary(result.summary);
    } catch (error) {
      console.error("Failed to summarize document:", error);
      setError("Could not summarize the document. Please try again.");
    }
    setIsSummarizing(false);
  };

  const fetchQuestions = useCallback(async () => {
    setGameState('loading');
    setError(null);
    
    try {
      let questions: GenerateQuizQuestionOutput[] = [];
      
      const questionPromises = Array.from({ length: numberOfQuestions }, () => 
        generateQuizQuestion({ topic: documentText ? undefined : topic, difficulty, documentText: documentText || undefined })
      );
      
      questions = await Promise.all(questionPromises);

      if (humorMode) {
        questions = await Promise.all(questions.map(async (questionData) => {
          try {
            const humorousData = await injectHumorIntoAnswers({
              questionText: questionData.question,
              answerOptions: questionData.answers,
            });
            // Ensure the correct answer remains in the options, even if the AI changes it.
            if (!humorousData.humorousAnswerOptions.includes(questionData.correctAnswer)) {
                // Replace a random incorrect answer with the correct one.
                const incorrectAnswers = humorousData.humorousAnswerOptions.filter(opt => opt !== questionData.correctAnswer);
                const randomIndex = Math.floor(Math.random() * incorrectAnswers.length);
                humorousData.humorousAnswerOptions[humorousData.humorousAnswerOptions.indexOf(incorrectAnswers[randomIndex])] = questionData.correctAnswer;
            }
            return { ...questionData, answers: humorousData.humorousAnswerOptions };
          } catch (humorError) {
            console.warn("Could not generate humorous answers, using standard ones.", humorError);
            return questionData; // Fallback to original
          }
        }));
      }

      const processedQuestions = questions.map(q => ({
          ...q,
          answers: [...q.answers].sort(() => Math.random() - 0.5)
      }));


      setQuiz(processedQuestions);
      setCurrentQuestionIndex(0);
      setGameState('playing');
      setTimer(questionTime);
    } catch (error) {
      console.error("Failed to generate quiz questions:", error);
      setError("Could not generate questions. The AI may be unavailable or the request timed out. Please try again later.");
      setGameState('setup');
    }
  }, [topic, difficulty, humorMode, toast, numberOfQuestions, documentText, questionTime]);

  const handleStartQuiz = useCallback(async () => {
    setGameState('loading');
    setScore(0);
    setCurrentQuestionIndex(0);
    setStudyTips(null);
    await fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameState === 'playing' && timer > 0) {
      interval = setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
    } else if (timer === 0 && gameState === 'playing') {
      setIsCorrect(false);
      setGameState('answered');
    }
    return () => clearInterval(interval);
  }, [timer, gameState]);

  const handleSubmitAnswer = () => {
    if (!currentQuestion) return;
    const answer = (selectedAnswer || customAnswer).trim();
    const correct = answer.toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
    
    setIsCorrect(correct);
    if (correct) {
      setScore(s => s + 10);
    }
    setGameState('answered');
  };

  const handleNextQuestion = useCallback(() => {
    setIsCorrect(null);
    setSelectedAnswer(null);
    setCustomAnswer('');

    if (currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setGameState('playing');
      setTimer(questionTime);
    } else {
      if (user) {
        const newHistoryEntry: QuizHistoryEntry = {
          id: new Date().toISOString(),
          topic: documentText ? `Doc: ${fileName}` : topic,
          difficulty,
          score,
          numberOfQuestions: quiz.length,
          date: new Date().toLocaleString(),
          questions: quiz,
        };
        
        try {
          const updatedHistory = [newHistoryEntry, ...history];
          setHistory(updatedHistory);
          localStorage.setItem(`quizHistory_${user.uid}`, JSON.stringify(updatedHistory));
        } catch (error) {
          console.error("Could not save quiz history to localStorage", error);
          setError("Could not save quiz history.");
        }
      }
      
      setGameState('finished');
    }
  }, [currentQuestionIndex, quiz, questionTime, documentText, fileName, topic, difficulty, score, history, user]);
  
  const handleRestart = () => {
    setGameState('setup');
    setScore(0);
    setQuiz([]);
    setCurrentQuestionIndex(0);
  }
  
  const handleClearHistory = () => {
    if (user) {
      try {
        localStorage.removeItem(`quizHistory_${user.uid}`);
        setHistory([]);
        setStudyTips(null);
        toast({ title: "History Cleared", description: "Your quiz history has been cleared." });
      } catch (error) {
        console.error("Could not clear quiz history from localStorage", error);
        setError("Could not clear quiz history.");
      }
    }
  };

  const handleExportHistory = () => {
    if (history.length === 0) {
      toast({ title: "No History", description: "There is no quiz history to export.", variant: "default" });
      return;
    }
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>QuizWiz History</title>
          <style>
            body { font-family: sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
            h1 { color: #A050BE; text-align: center; }
            .quiz-session { border: 1px solid #ccc; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
            .quiz-header { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 20px; }
            .quiz-header h2 { margin: 0; }
            .quiz-header p { margin: 5px 0 0; color: #666; }
            .question-block { margin-bottom: 20px; }
            .question-block h3 { margin: 0 0 10px; }
            .answers-list { list-style: none; padding-left: 0; }
            .answers-list li { padding: 5px; border-radius: 4px; }
            .correct-answer { background-color: #e6ffed; font-weight: bold; color: #28a745; }
            .explanation { margin-top: 10px; padding: 10px; background-color: #f8f9fa; border-left: 3px solid #A050BE; font-size: 0.9em; }
          </style>
        </head>
        <body>
          <h1>QuizWiz History</h1>
          ${history.map(entry => `
            <div class="quiz-session">
              <div class="quiz-header">
                <h2>${entry.topic}</h2>
                <p>Date: ${entry.date}</p>
                <p>Score: ${entry.score}/${entry.numberOfQuestions * 10} | Difficulty: ${entry.difficulty}</p>
              </div>
              ${entry.questions.map((q, index) => `
                <div class="question-block">
                  <h3>Question ${index + 1}: ${q.question}</h3>
                  <ul class="answers-list">
                    ${q.answers.map(ans => `
                      <li class="${ans === q.correctAnswer ? 'correct-answer' : ''}">${ans}</li>
                    `).join('')}
                  </ul>
                  <div class="explanation"><strong>Explanation:</strong> ${q.explanation}</div>
                </div>
              `).join('')}
            </div>
          `).join('')}
        </body>
        </html>
      `;
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const dataStr = URL.createObjectURL(blob);
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `quizwiz_history_${new Date().toISOString()}.html`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      URL.revokeObjectURL(dataStr);
      toast({ title: "History Exported", description: "Your quiz history has been downloaded as an HTML file." });
    } catch (error) {
      console.error("Could not export quiz history", error);
      setError("Could not export quiz history.");
    }
  };


  const handleGetStudyTips = async () => {
    if(history.length === 0) {
      toast({ title: "No History", description: "Complete a quiz to get study tips.", variant: "default" });
      return;
    }
    setIsLoadingTips(true);
    setStudyTips(null);
    setError(null);
    try {
      const result = await getStudyRecommendations(history);
      setStudyTips(result.recommendations);
    } catch (error) {
      console.error("Could not get study tips", error);
      setError("Could not generate study tips. Please try again.");
    } finally {
      setIsLoadingTips(false);
    }
  }

  const handleTogglePin = async (question: GenerateQuizQuestionOutput) => {
    setIsPinning(true);
    setError(null);
    const existingPin = pinnedQuestions.find(pq => pq.question === question.question);

    if (existingPin) {
        await removeLocalPinnedQuestion(existingPin.id);
        setPinnedQuestions(prev => prev.filter(pq => pq.id !== existingPin.id));
        toast({ title: "Question Unpinned", description: "Removed from your local pinned list." });
    } else {
        try {
            toast({
                title: "Generating Visual Explanation...",
                description: "This may take a moment. Please wait.",
                duration: 5000,
            });
            const { imageUrl } = await generateExplanationImage({ question: question.question, topic });
            const newId = await addLocalPinnedQuestion({ ...question, explanationImageUrl: imageUrl });
            if (newId) {
                setPinnedQuestions(prev => [{ ...question, id: newId, explanationImageUrl: imageUrl }, ...prev]);
                toast({ title: "Question Pinned!", description: "An image was generated for the explanation and saved locally." });
            } else {
                setError("Could not pin the question locally.");
            }
        } catch (error) {
            console.error("Error generating image or pinning question:", error);
            setError("Could not generate an explanation image. The question was not pinned.");
        }
    }
    setIsPinning(false);
  };

  const handleClearPinned = async () => {
    await clearLocalPinnedQuestions();
    setPinnedQuestions([]);
    toast({ title: "Pinned Cleared", description: "Your local pinned questions list has been cleared." });
  };


  const getAnswerClass = (answer: string) => {
    if (gameState !== 'answered') return 'hover:bg-secondary';
    if (answer === currentQuestion?.correctAnswer) {
      return 'bg-green-100 border-green-500 ring-2 ring-green-500 scale-105 dark:bg-green-900/30 dark:border-green-700';
    }
    if ((answer === selectedAnswer || answer === customAnswer) && !isCorrect) {
      return 'bg-red-100 border-red-500 dark:bg-red-900/30 dark:border-red-700';
    }
    return '';
  };

  const progressValue = (timer / questionTime) * 100;

  if (gameState === 'setup' || (gameState === 'loading' && quiz.length === 0)) {
    return (
        <Card className="w-full max-w-lg shadow-2xl">
          <Tabs defaultValue="setup" onValueChange={setActiveTab}>
            <CardHeader>
                <div className="text-center space-y-2 mb-4">
                  <Link href="/" className="inline-flex items-center gap-2">
                    <BrainCircuit className="h-10 w-10 text-primary" />
                    <CardTitle className="text-3xl font-bold">QuizWiz</CardTitle>
                  </Link>
                  <CardDescription>Configure your quiz or review your history.</CardDescription>
                </div>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="setup">New Quiz</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                  <TabsTrigger value="pinned">Pinned</TabsTrigger>
                </TabsList>
            </CardHeader>

            <TabsContent value="setup">
              <CardContent className="space-y-4">
                  {error && (
                    <Alert variant="destructive" className="bg-destructive/10">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertTitle>An Error Occurred</AlertTitle>
                        <AlertDescription>
                            {error}
                        </AlertDescription>
                    </Alert>
                   )}

                   {hasSubscribed ? (
                    <div className="text-center text-sm text-muted-foreground">
                        <p>
                        Check out our{' '}
                        <Link href="https://www.youtube.com/channel/UCPba8NyEoDZPM8fUZNp3UsA" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">
                            YouTube channel
                        </Link>
                        {' '}for more fun content!
                        </p>
                    </div>
                    ) : (
                    <Alert className="bg-secondary/50">
                        <Youtube className="h-4 w-4" />
                        <AlertTitle>Stay Sharp!</AlertTitle>
                        <AlertDescription className="flex items-center justify-between">
                            <p>Subscribe to our YouTube channel for more fun content.</p>
                            <Link href="https://www.youtube.com/channel/UCPba8NyEoDZPM8fUZNp3UsA" target="_blank" rel="noopener noreferrer" onClick={handleSubscribeClick}>
                            <Button size="sm" variant="outline" className="ml-4">
                                Subscribe <ArrowRight className="ml-2 h-3 w-3"/>
                            </Button>
                            </Link>
                        </AlertDescription>
                    </Alert>
                    )}

                  <div className="space-y-2">
                      <Label htmlFor="topic">Topic (optional if providing a document)</Label>
                      <Input id="topic" placeholder="e.g., Ancient Rome" value={topic} onChange={(e) => setTopic(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select value={difficulty} onValueChange={(value: Difficulty) => setDifficulty(value)}>
                          <SelectTrigger id="difficulty">
                              <SelectValue placeholder="Select difficulty" />
                          </SelectTrigger>
                          <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="numberOfQuestions"># Questions</Label>
                        <Input id="numberOfQuestions" type="number" min="1" max="20" value={numberOfQuestions} onChange={(e) => setNumberOfQuestions(Math.max(1, parseInt(e.target.value, 10)) || 1)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="questionTime">Time (s)</Label>
                        <Input id="questionTime" type="number" min="5" max="120" value={questionTime} onChange={(e) => setQuestionTime(Math.max(5, parseInt(e.target.value, 10)) || DEFAULT_QUESTION_TIMER_SECONDS)} />
                    </div>
                  </div>
                  <div className="space-y-3">
                      <Label className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Generate from Document
                      </Label>
                      {fileName ? (
                        <div className="flex items-center justify-between rounded-lg border bg-secondary/50 p-2.5">
                          <span className="text-sm text-muted-foreground truncate pr-2">{fileName}</span>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRemoveFile}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer hover:bg-secondary">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                              <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                              <p className="mb-1 text-xs text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                              <p className="text-xs text-muted-foreground">Any text-based file</p>
                          </div>
                          <Input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="text/*,.md,.csv,.json,.py,.js,.html,.css" />
                        </Label>
                      )}
                      {documentText && !summary && (
                        <Button onClick={handleSummarize} disabled={isSummarizing} className="w-full">
                          {isSummarizing ? <Loader2 className="animate-spin" /> : <><FileSearch className="mr-2 h-4 w-4" /> Summarize Document</>}
                        </Button>
                      )}
                      {summary && (
                        <div className="space-y-2">
                            <Label>Summary</Label>
                            <Textarea readOnly value={summary} className="h-28 text-sm" />
                        </div>
                      )}
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                          <Label htmlFor="humor-mode" className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-accent" />
                            Humor Mode
                          </Label>
                          <p className="text-xs text-muted-foreground">
                              Spice up your quiz with funny answers!
                          </p>
                      </div>
                      <Switch id="humor-mode" checked={humorMode} onCheckedChange={setHumorMode} />
                  </div>
              </CardContent>
              <CardFooter>
                  <Button onClick={handleStartQuiz} className="w-full" size="lg" disabled={(!topic && !documentText) || gameState === 'loading'}>
                      {gameState === 'loading' ? <Loader2 className="animate-spin" /> : <>Start Quiz <ArrowRight className="ml-2 h-4 w-4" /></>}
                  </Button>
              </CardFooter>
            </TabsContent>
            <TabsContent value="history">
              <CardContent className="space-y-4">
                 {error && (
                    <Alert variant="destructive" className="bg-destructive/10">
                        <ShieldAlert className="h-4 w-4" />
                        <AlertTitle>An Error Occurred</AlertTitle>
                        <AlertDescription>
                            {error}
                        </AlertDescription>
                    </Alert>
                )}
                {user ? (
                  history.length > 0 ? (
                    <>
                      {studyTips && !isLoadingTips && (
                          <Alert>
                            <Sparkles className="h-4 w-4" />
                            <AlertTitle>Study Recommendations</AlertTitle>
                            <AlertDescription>
                              <div className="prose prose-sm dark:prose-invert" dangerouslySetInnerHTML={{ __html: studyTips.replace(/\n/g, '<br />') }} />
                            </AlertDescription>
                          </Alert>
                      )}
                      <Button onClick={handleGetStudyTips} className="w-full" disabled={isLoadingTips}>
                        {isLoadingTips ? <Loader2 className="animate-spin" /> : <><Sparkles className="mr-2 h-4 w-4" /> Get Study Tips</>}
                      </Button>
                      <ScrollArea className="h-[250px] sm:h-[300px]">
                        <div className="space-y-4 pr-4">
                        {history.map((entry) => (
                          <Dialog key={entry.id}>
                            <div className="flex justify-between items-center rounded-lg border p-3 transition-colors hover:bg-secondary/50">
                                <div className="overflow-hidden">
                                    <p className="font-semibold truncate">{entry.topic}</p>
                                    <p className="text-sm text-muted-foreground">{entry.date}</p>
                                    <div className="flex items-center flex-wrap gap-2 mt-2">
                                      <Badge variant="outline">{entry.difficulty}</Badge>
                                      <Badge variant="secondary">{entry.score}/{entry.numberOfQuestions * 10} pts</Badge>
                                      <DialogTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-auto px-2 py-0.5 text-xs">
                                          <Eye className="mr-1 h-3 w-3" /> View
                                        </Button>
                                      </DialogTrigger>
                                    </div>
                                </div>
                                <Trophy className="h-6 w-6 text-accent flex-shrink-0 ml-4" />
                            </div>
                            <DialogContent className="max-w-md sm:max-w-lg">
                              <DialogHeader>
                                <DialogTitle>Quiz Review: {entry.topic}</DialogTitle>
                                <DialogDescription>
                                  Score: {entry.score}/{entry.numberOfQuestions * 10}
                                </DialogDescription>
                              </DialogHeader>
                              <ScrollArea className="h-[60vh] pr-4">
                                <Accordion type="single" collapsible className="w-full">
                                  {entry.questions.map((q, index) => (
                                    <AccordionItem key={index} value={`item-${index}`}>
                                      <AccordionTrigger>{index + 1}. {q.question}</AccordionTrigger>
                                      <AccordionContent>
                                        <div className="space-y-2">
                                          {q.answers.map((ans, ansIndex) => (
                                            <p key={ansIndex} className={`text-sm ${ans === q.correctAnswer ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
                                              - {ans}
                                            </p>
                                          ))}
                                          <div className="mt-2 pt-2 border-t">
                                            <p className="text-sm font-semibold">Explanation:</p>
                                            <p className="text-sm text-muted-foreground">{q.explanation}</p>
                                          </div>
                                        </div>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ))}
                                </Accordion>
                              </ScrollArea>
                            </DialogContent>
                          </Dialog>
                        ))}
                        </div>
                      </ScrollArea>
                      <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={handleClearHistory} className="w-full">
                            <Trash2 className="mr-2 h-4 w-4" /> Clear History
                          </Button>
                          <Button variant="outline" size="sm" onClick={handleExportHistory} className="w-full">
                            <Download className="mr-2 h-4 w-4" /> Export as HTML
                          </Button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-[300px] sm:h-[350px]">
                      <History className="h-12 w-12 mb-4" />
                      <p className="font-semibold">No quiz history yet.</p>
                      <p className="text-sm">Complete a quiz to see your results here!</p>
                    </div>
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-[300px] sm:h-[350px]">
                    <History className="h-12 w-12 mb-4" />
                    <p className="font-semibold">Please log in to view your history.</p>
                    <p className="text-sm">Your quiz results will be saved to your account.</p>
                     <Link href="/login" className="mt-4">
                        <Button>Log In</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </TabsContent>
            <TabsContent value="pinned">
                <CardContent className="space-y-4">
                    {error && (
                        <Alert variant="destructive" className="bg-destructive/10">
                            <ShieldAlert className="h-4 w-4" />
                            <AlertTitle>An Error Occurred</AlertTitle>
                            <AlertDescription>
                                {error}
                            </AlertDescription>
                        </Alert>
                    )}
                    {isLoadingPinned ? (
                         <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-[300px] sm:h-[350px]">
                            <Loader2 className="h-12 w-12 mb-4 animate-spin" />
                            <p className="font-semibold">Loading Pinned Questions...</p>
                        </div>
                    ) : pinnedQuestions.length > 0 ? (
                        <>
                            <ScrollArea className="h-[350px] sm:h-[400px]">
                                <Accordion type="single" collapsible className="w-full pr-4">
                                  {pinnedQuestions.map((q, index) => (
                                    <AccordionItem key={q.id} value={`item-${index}`}>
                                      <AccordionTrigger>{index + 1}. {q.question}</AccordionTrigger>
                                      <AccordionContent>
                                        <div className="space-y-4">
                                           <ul className="space-y-2">
                                            {q.answers.map((ans, ansIndex) => (
                                                <li key={ansIndex} className={`text-sm ${ans === q.correctAnswer ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
                                                - {ans}
                                                </li>
                                            ))}
                                            </ul>
                                          <div className="pt-3 border-t">
                                            <p className="text-sm font-semibold">Explanation:</p>
                                            <p className="text-sm text-muted-foreground">{q.explanation}</p>
                                            {q.explanationImageUrl && (
                                                <div className="mt-4">
                                                    <Image
                                                    src={q.explanationImageUrl}
                                                    alt={`Explanation for "${q.question}"`}
                                                    width={400}
                                                    height={250}
                                                    className="rounded-lg object-cover w-full h-auto"
                                                    />
                                                </div>
                                            )}
                                          </div>
                                        </div>
                                      </AccordionContent>
                                    </AccordionItem>
                                  ))}
                                </Accordion>
                            </ScrollArea>
                            <Button variant="outline" size="sm" onClick={handleClearPinned} className="w-full">
                                <Trash2 className="mr-2 h-4 w-4" /> Clear All Pinned
                            </Button>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-[300px] sm:h-[350px]">
                            <Bookmark className="h-12 w-12 mb-4" />
                            <p className="font-semibold">No pinned questions yet.</p>
                            <p className="text-sm">Click the pin icon during a quiz to save important questions for later review!</p>
                        </div>
                    )}
                </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
    );
  }

  if (gameState === 'loading') {
    return (
      <div className="flex flex-col items-center gap-4 text-primary">
        <Loader2 className="h-10 w-10 sm:h-12 sm:w-12 animate-spin" />
        <p className="text-base sm:text-lg font-semibold">Generating your quiz...</p>
        <p className="text-sm text-muted-foreground">Please wait a moment.</p>
      </div>
    );
  }

  if (gameState === 'finished') {
    return (
      <Card className="w-full max-w-md shadow-2xl text-center animate-in fade-in-50 zoom-in-95">
        <CardHeader>
          <Trophy className="h-14 w-14 sm:h-16 sm:w-16 text-accent mx-auto" />
          <CardTitle className="text-2xl sm:text-3xl">Quiz Complete!</CardTitle>
          <CardDescription>You've reached the end of the quiz.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive" className="bg-destructive/10">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>An Error Occurred</AlertTitle>
                <AlertDescription>
                    {error}
                </AlertDescription>
            </Alert>
          )}
          <p className="text-4xl sm:text-5xl font-bold">{score}</p>
          <p className="text-sm sm:text-base text-muted-foreground">You answered {score / 10} out of {quiz.length} questions correctly.</p>
        </CardContent>
        <CardFooter className="flex-col sm:flex-row gap-2">
          <Button onClick={handleRestart} className="w-full sm:w-auto flex-1">
            Play Again
          </Button>
           <Link href="/" className="w-full sm:w-auto">
             <Button variant="outline" className="w-full">
               Back to Home
             </Button>
           </Link>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <Card className="w-full max-w-2xl shadow-2xl transition-all animate-in fade-in zoom-in-95">
      <CardHeader>
        <div className="flex justify-between items-center mb-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-muted-foreground">
            <Trophy className="h-5 w-5 text-accent" />
            <span>Score: {score}</span>
          </div>
          <div className="font-semibold text-muted-foreground">Question {currentQuestionIndex + 1} / {quiz.length}</div>
        </div>
        <Progress value={progressValue} className="h-2 [&>div]:bg-primary" />
        <div className="flex items-center justify-center gap-2 mt-2 font-mono text-base sm:text-lg text-primary">
          <TimerIcon className="h-5 w-5" />
          <span>{timer}s</span>
        </div>
        <div className="flex items-start justify-between gap-4 pt-4 sm:pt-6">
            <CardTitle className="text-center text-xl sm:text-2xl flex-1">
                {currentQuestion?.question}
            </CardTitle>
            {currentQuestion && (
                 <Button
                    variant="ghost"
                    size="icon"
                    className={cn("h-8 w-8 flex-shrink-0 rounded-full", isCurrentQuestionPinned && "bg-accent text-accent-foreground hover:bg-accent/90", isPinning && "animate-spin")}
                    onClick={() => handleTogglePin(currentQuestion)}
                    disabled={isPinning}
                    title={isCurrentQuestionPinned ? 'Unpin question' : 'Pin question'}
                >
                    {isPinning ? <Loader2 className="h-5 w-5"/> : (isCurrentQuestionPinned ? <PinOff className="h-5 w-5" /> : <Pin className="h-5 w-5" />)}
                </Button>
            )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
         {error && (
            <Alert variant="destructive" className="bg-destructive/10">
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>An Error Occurred</AlertTitle>
                <AlertDescription>
                    {error}
                </AlertDescription>
            </Alert>
        )}
        <RadioGroup value={selectedAnswer ?? ''} onValueChange={setSelectedAnswer} disabled={gameState === 'answered'}>
          <div className="space-y-3">
            {currentQuestion.answers.map((answer, index) => (
              <div key={index} className={`flex items-center space-x-3 rounded-lg border p-3 sm:p-4 transition-all duration-300 ${getAnswerClass(answer)}`}>
                <RadioGroupItem value={answer} id={`r${index}`} />
                <Label htmlFor={`r${index}`} className="text-sm sm:text-base flex-1 cursor-pointer">{answer}</Label>
              </div>
            ))}
          </div>
        </RadioGroup>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or type your own</span>
          </div>
        </div>
        <Input placeholder="Your answer..." value={customAnswer} onChange={e => setCustomAnswer(e.target.value)} disabled={gameState === 'answered'} />
      </CardContent>
      <CardFooter className="flex-col gap-4">
        {gameState !== 'answered' && (
          <Button onClick={handleSubmitAnswer} className="w-full" disabled={!selectedAnswer && !customAnswer}>
            Submit Answer
          </Button>
        )}
        {gameState === 'answered' && (
          <div className="flex w-full flex-col items-center gap-4 animate-in fade-in">
              <div className={`w-full rounded-lg p-3 text-center flex items-center justify-center gap-2 ${isCorrect ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                  {isCorrect ? <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" /> : <XCircle className="h-6 w-6 text-red-600 dark:text-red-500" />}
                  <p className={`text-base sm:text-xl font-bold ${isCorrect ? 'text-green-800 dark:text-green-400' : 'text-red-800 dark:text-red-400'}`}>
                      {isCorrect ? 'Correct!' : (timer === 0 ? "Time's Up!" : 'Incorrect!')}
                  </p>
              </div>
              <div className="text-center p-3 sm:p-4 border rounded-lg bg-secondary/50 w-full">
                  <p className="text-sm sm:text-base"><span className="font-bold">The correct answer is:</span> <span className="font-semibold text-primary">{currentQuestion?.correctAnswer}</span></p>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground">{currentQuestion?.explanation}</p>
              </div>
              <Button onClick={handleNextQuestion} className="w-full">
                  {currentQuestionIndex < quiz.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
