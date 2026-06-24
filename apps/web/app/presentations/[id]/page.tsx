import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Download, Loader2, RefreshCw } from 'lucide-react';
import { UserButton } from '@clerk/nextjs';

export default async function PresentationEditorPage({ params }: { params: { id: string } }) {
  const { userId, getToken } = await auth();
  if (!userId) redirect('/sign-in');

  const token = await getToken();
  
  // Wait for `params` due to Next.js 15 route params being async
  const { id } = await params;

  let presentation;
  try {
    const res = await fetch(`http://localhost:3001/presentations/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store', // Real-time data
    });
    
    if (!res.ok) {
      if (res.status === 404) return <div className="p-8 text-center text-xl">Presentation not found</div>;
      throw new Error('Failed to fetch');
    }
    presentation = await res.json();
  } catch (error) {
    return <div className="p-8 text-center text-red-500">Error loading presentation data.</div>;
  }

  const isGenerating = presentation.status === 'GENERATING' || presentation.status === 'DRAFT';

  return (
    <div className="min-h-screen bg-background">
      <header className="container mx-auto px-6 py-4 flex items-center justify-between border-b border-border/40 backdrop-blur-md bg-background/50 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <a href="/">← Dashboard</a>
          </Button>
          <span className="text-xl font-bold">{presentation.title}</span>
          {isGenerating && (
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-medium">
              <Loader2 className="w-3 h-3 animate-spin" /> Agents are generating...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="default" size="sm" className="gap-2" disabled={isGenerating}>
            <Play className="w-4 h-4" /> Present
          </Button>
          <Button variant="outline" size="sm" className="gap-2" disabled={isGenerating}>
            <Download className="w-4 h-4" /> Export
          </Button>
          <UserButton appearance={{ elements: { avatarBox: "w-8 h-8" } }} />
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 grid lg:grid-cols-[250px_1fr] gap-8">
        {/* Sidebar Outline */}
        <aside className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Slides</h3>
            <Button variant="ghost" size="icon" className="w-6 h-6">
              <RefreshCw className="w-3 h-3" />
            </Button>
          </div>
          <div className="space-y-2">
            {presentation.slides.map((slide: any, index: number) => {
              const isReady = slide.status === 'COMPLETED';
              return (
                <div key={slide.id} className="p-3 rounded-lg border bg-card hover:bg-accent cursor-pointer transition-colors flex flex-col gap-1">
                  <div className="text-xs font-medium text-muted-foreground">Slide {index + 1}</div>
                  <div className="text-sm font-semibold truncate">{slide.title}</div>
                  {!isReady && <div className="text-[10px] text-blue-400 flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin"/> Drafting...</div>}
                </div>
              );
            })}
            {presentation.slides.length === 0 && (
              <div className="text-sm text-muted-foreground p-4 border border-dashed rounded-lg text-center">
                Planner Agent is designing structure...
              </div>
            )}
          </div>
        </aside>

        {/* Main Editor Canvas */}
        <section className="bg-secondary/30 rounded-2xl border flex flex-col items-center justify-center min-h-[600px] p-8">
          {presentation.slides.length > 0 ? (
            <div className="w-full max-w-4xl space-y-8">
              {presentation.slides.map((slide: any, i: number) => {
                let contentData: any = {};
                try {
                  contentData = typeof slide.content === 'string' ? JSON.parse(slide.content) : slide.content;
                } catch(e) {}
                
                return (
                  <Card key={slide.id} className="w-full aspect-[16/9] shadow-xl relative overflow-hidden group">
                    <CardHeader>
                      <CardTitle className="text-4xl">{slide.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="prose dark:prose-invert max-w-none text-lg">
                        {contentData?.text || 'Writing in progress...'}
                      </div>
                    </CardContent>
                    
                    {slide.notes && (
                      <div className="absolute bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Speaker Notes</div>
                        <p className="text-sm text-foreground">{slide.notes}</p>
                      </div>
                    )}
                  </Card>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-primary/50" />
              <p>Summoning the Planner Agent...</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
