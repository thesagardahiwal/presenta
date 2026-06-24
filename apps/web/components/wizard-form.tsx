"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

export function WizardForm() {
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [type, setType] = useState('business');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { getToken } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;
    
    setIsLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('http://localhost:3001/presentations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: topic,
          topic: topic,
          audience: audience,
          presentationType: type,
        }),
      });

      if (!res.ok) throw new Error('Failed to create presentation');
      const data = await res.json();
      router.push(`/presentations/${data.id}`);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2 group">
        <Label htmlFor="topic" className="group-focus-within:text-primary transition-colors">Topic or Idea</Label>
        <Input 
          id="topic" 
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Q3 Marketing Strategy" 
          className="h-12 bg-background/50 border-border/50 focus:border-primary transition-colors" 
          required
        />
      </div>
      <div className="space-y-2 group">
        <Label htmlFor="audience" className="group-focus-within:text-primary transition-colors">Target Audience</Label>
        <Input 
          id="audience" 
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
          placeholder="e.g., Executive Board" 
          className="h-12 bg-background/50 border-border/50 focus:border-primary transition-colors" 
        />
      </div>
      <div className="space-y-2 group">
        <Label htmlFor="type" className="group-focus-within:text-primary transition-colors">Presentation Type</Label>
        <select 
          id="type" 
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="flex h-12 w-full items-center justify-between rounded-md border border-border/50 bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors appearance-none"
        >
          <option value="business">Business Pitch</option>
          <option value="sales">Sales Deck</option>
          <option value="training">Training Session</option>
          <option value="research">Research Presentation</option>
        </select>
      </div>
      <Button disabled={isLoading} type="submit" className="w-full h-12 text-lg shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all duration-300">
        {isLoading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Starting Agents...</> : 'Generate with AI'}
      </Button>
    </form>
  );
}
