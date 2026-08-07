import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Terminal, Cpu, Code2, Sparkles, ArrowLeft, ArrowUpRight, SquareTerminal, EyeOff, StopCircle, RotateCcw, Play } from "lucide-react";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Top Navigation */}
        <div className="flex items-center justify-between border-b pb-6">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-[#E93F3F]" />
            <div>
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
                Xode Documentation
              </h1>
              <p className="text-sm text-muted-foreground">
                Everything you need to know about building with Xode IDE
              </p>
            </div>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go to Dashboard
            </Button>
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border rounded-xl p-6 bg-card space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 text-[#E93F3F] flex items-center justify-center">
              <Terminal className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">Browser WebContainers</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Xode runs full Node.js web containers entirely inside your browser. No local setup or installation needed. Run `npm install` and start dev servers instantly.
            </p>
          </div>

          <div className="border rounded-xl p-6 bg-card space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">AI Code Intelligence</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Real-time inline code completion, AI code generation, and intelligent error detection powered by Google Gemini model integration.
            </p>
          </div>

          <div className="border rounded-xl p-6 bg-card space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">Multiple Framework Templates</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              One-click starters for React, Next.js, Express, Hono, Vue, and Angular with pre-configured build tools and live preview support.
            </p>
          </div>

          <div className="border rounded-xl p-6 bg-card space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 text-green-500 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold">Interactive Terminal & Live Preview</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Full Xterm.js terminal running a persistent jsh shell session inside the WebContainer. Commands execute in a real shell with persistent working directory, environment variables, and native job control. Stop or restart the dev server without losing your terminal session.
            </p>
          </div>
        </div>

        {/* Terminal Controls Reference */}
        <div className="border rounded-xl p-8 bg-card space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <SquareTerminal className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold">Terminal & Container Controls</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            The WebContainer preview toolbar provides controls to manage the dev server and terminal visibility. The terminal always stays alive in the background.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4 space-y-2 bg-muted/30">
              <div className="flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-muted-foreground" />
                <span className="font-semibold text-sm">Hide / Show Terminal</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Toggles the terminal panel visibility. The shell session stays alive and all output is preserved — nothing is lost when hidden.
              </p>
            </div>
            <div className="border rounded-lg p-4 space-y-2 bg-muted/30">
              <div className="flex items-center gap-2">
                <StopCircle className="w-4 h-4 text-red-500" />
                <span className="font-semibold text-sm">Stop</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Kills the running dev server and clears the preview. The terminal remains fully interactive — you can run commands manually.
              </p>
            </div>
            <div className="border rounded-lg p-4 space-y-2 bg-muted/30">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4 text-green-500" />
                <span className="font-semibold text-sm">Start</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Re-runs the full setup: mount files, install dependencies, and start the dev server. Shown when no server is running.
              </p>
            </div>
            <div className="border rounded-lg p-4 space-y-2 bg-muted/30">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-blue-500" />
                <span className="font-semibold text-sm">Restart</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Kills the current dev server and re-runs the full setup from scratch. Shown only while the server is running.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Guide */}
        <div className="border rounded-xl p-8 bg-muted/40 space-y-6">
          <h2 className="text-2xl font-bold">Quick Start Guide</h2>
          <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
            <li>
              <strong className="text-foreground">Create a Playground:</strong> Go to the Dashboard and click <span className="text-[#E93F3F]">Add New</span> to select your starter template.
            </li>
            <li>
              <strong className="text-foreground">Code in Monaco Editor:</strong> Edit project files with syntax highlighting, auto-format, and tabs.
            </li>
            <li>
              <strong className="text-foreground">Live WebContainer Execution:</strong> Watch your development server compile automatically in the Live Preview pane. Use the toolbar to Stop, Start, or Restart the server — the terminal stays alive throughout.
            </li>
            <li>
              <strong className="text-foreground">Save & Share:</strong> All file edits sync automatically and persist to your cloud playground.
            </li>
          </ol>

          <div className="pt-4 flex gap-4">
            <Link href="/dashboard">
              <Button className="bg-[#E93F3F] hover:bg-[#d03636] text-white">
                Start Coding Now
                <ArrowUpRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
