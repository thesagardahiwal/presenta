import { SignInButton, UserButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Presentation, Wand2, Sparkles, LayoutTemplate, Share2 } from 'lucide-react'
import { WizardForm } from '@/components/wizard-form'

export default async function Home() {
  const { userId } = await auth()

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background gradients for modern SaaS look */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background -z-10" />
      <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[600px] bg-primary/10 blur-[120px] rounded-full -z-10" />

      <header className="container mx-auto px-6 py-4 flex items-center justify-between border-b border-border/40 backdrop-blur-md bg-background/50 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary rounded-lg text-primary-foreground">
            <Presentation className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
            Presenta
          </span>
        </div>
        <nav>
          {!userId ? (
            <SignInButton mode="modal">
              <Button variant="default" className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300">
                Sign In <Sparkles className="w-4 h-4" />
              </Button>
            </SignInButton>
          ) : (
            <UserButton appearance={{ elements: { avatarBox: "w-10 h-10 border-2 border-primary/20" } }} />
          )}
        </nav>
      </header>

      <main className="container mx-auto px-6 py-20">
        {!userId ? (
          <div className="text-center max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-border text-sm font-medium text-muted-foreground mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              AI-Powered Presentation OS
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[1.1]">
              Presentations that <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-500 to-purple-600 animate-gradient-x">
                WOW your audience
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Not just a generator. Presenta acts as your personal team of experts—Researcher, Writer, Designer, and Presenter—to craft production-ready decks in seconds.
            </p>
            <div className="pt-8 flex items-center justify-center gap-4">
              <SignInButton mode="modal">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/25 hover:scale-105 transition-all duration-300">
                  Get Started for Free
                </Button>
              </SignInButton>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full hover:bg-secondary">
                View Examples
              </Button>
            </div>

            {/* Feature Highlights */}
            <div className="grid md:grid-cols-3 gap-6 pt-24 text-left">
              <Card className="bg-background/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Wand2 className="w-10 h-10 text-primary mb-2" />
                  <CardTitle>Multi-Agent AI</CardTitle>
                  <CardDescription>Dedicated agents research, write, and design your slides to perfection.</CardDescription>
                </CardHeader>
              </Card>
              <Card className="bg-background/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <LayoutTemplate className="w-10 h-10 text-blue-500 mb-2" />
                  <CardTitle>Stunning Layouts</CardTitle>
                  <CardDescription>Say goodbye to boring templates. Dynamic, modern SaaS-style aesthetics.</CardDescription>
                </CardHeader>
              </Card>
              <Card className="bg-background/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Share2 className="w-10 h-10 text-purple-500 mb-2" />
                  <CardTitle>Export Anywhere</CardTitle>
                  <CardDescription>Export to PPTX, PDF, or present directly from the web seamlessly.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="mb-12 flex items-end justify-between">
              <div>
                <h2 className="text-4xl font-bold tracking-tight mb-2">Welcome Back</h2>
                <p className="text-muted-foreground text-lg">What are we presenting today?</p>
              </div>
            </div>

            <div className="grid md:grid-cols-[1fr_400px] gap-8">
              {/* Dashboard Recent Presentations (Placeholder) */}
              <div className="space-y-6">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <LayoutTemplate className="w-5 h-5" />
                  Recent Presentations
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="group cursor-pointer hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-gradient-to-br from-card to-background">
                      <CardHeader className="p-4">
                        <div className="aspect-video bg-secondary/50 rounded-md mb-4 flex items-center justify-center group-hover:bg-primary/5 transition-colors">
                          <Presentation className="w-8 h-8 text-muted-foreground/50 group-hover:text-primary/50" />
                        </div>
                        <CardTitle className="text-lg">Project Alpha Pitch</CardTitle>
                        <CardDescription>Updated 2 hours ago</CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Wizard Quick Start */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent blur-3xl -z-10 rounded-3xl" />
                <Card className="border-primary/20 shadow-2xl shadow-primary/10 sticky top-24 backdrop-blur-xl bg-card/80">
                  <CardHeader>
                    <CardTitle className="text-2xl flex items-center gap-2">
                      <Wand2 className="w-6 h-6 text-primary" />
                      Create Presentation
                    </CardTitle>
                    <CardDescription>
                      Let our agents build your next presentation.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <WizardForm />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
