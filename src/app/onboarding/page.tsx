"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { getOnboardingSuggestions } from '@/ai/flows/get-onboarding-suggestions';
import { Badge } from '@/components/ui/badge';

const educationLevels = ["Elementary", "High School", "University", "Other"];

export default function OnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [educationLevel, setEducationLevel] = useState('');
  const [country, setCountry] = useState('');
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/signup');
    }
  }, [user, router]);

  const handleGenerateSuggestions = async () => {
    if (!educationLevel || !country) {
      toast({ title: "Missing Information", description: "Please select an education level and enter your country.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const result = await getOnboardingSuggestions({ educationLevel, country });
      setSuggestedTopics(result.suggestions);
    } catch (error) {
      console.error("Failed to get suggestions:", error);
      toast({ title: "Error", description: "Could not generate topic suggestions.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleFinishOnboarding = () => {
    // Here you would typically save this information to a user profile in a database.
    // For now, we'll just navigate to the quiz page.
    toast({ title: "Welcome!", description: "You are all set up." });
    router.push('/quiz');
  };

  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <main className="container mx-auto flex min-h-dvh flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome to QuizWiz, {user.displayName}!</CardTitle>
          <CardDescription>Tell us a little about yourself to get personalized quiz suggestions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="education">Education Level</Label>
            <Select onValueChange={setEducationLevel} value={educationLevel}>
              <SelectTrigger id="education">
                <SelectValue placeholder="Select your education level" />
              </SelectTrigger>
              <SelectContent>
                {educationLevels.map(level => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" placeholder="e.g., United States" value={country} onChange={e => setCountry(e.target.value)} />
          </div>

          {suggestedTopics.length > 0 ? (
            <div className="space-y-3 pt-4">
              <Label className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                Here are some suggested topics for you:
              </Label>
              <div className="flex flex-wrap gap-2">
                {suggestedTopics.map(topic => (
                  <Badge key={topic} variant="secondary" className="text-sm">{topic}</Badge>
                ))}
              </div>
            </div>
          ) : (
            <Button onClick={handleGenerateSuggestions} disabled={isLoading || !educationLevel || !country} className="w-full">
              {isLoading ? <Loader2 className="animate-spin" /> : <><Wand2 className="mr-2 h-4 w-4"/>Get Topic Suggestions</>}
            </Button>
          )}

        </CardContent>
        <CardFooter className="flex justify-end gap-2">
           <Button variant="ghost" onClick={() => router.push('/quiz')}>Skip</Button>
           <Button onClick={handleFinishOnboarding}>Finish</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
