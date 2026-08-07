"use client";
import React, { useEffect, useState, useRef } from "react";

import { transformToWebContainerFormat } from "../hooks/transformer";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

import { WebContainer } from "@webcontainer/api";
import { TemplateFolder } from "@/modules/playground/lib/path-to-json";
import TerminalComponent from "./terminal";

interface WebContainerPreviewProps {
  playgroundId?: string;
  templateData: TemplateFolder | null;
  serverUrl: string;
  isLoading: boolean;
  error: string | null;
  instance: WebContainer | null;
  writeFileSync: (path: string, content: string) => Promise<void>;
  forceResetup?: boolean;
}

const WebContainerPreview = ({
  playgroundId,
  templateData,
  error,
  instance,
  isLoading,
  serverUrl,
  writeFileSync,
  forceResetup = false,
}: WebContainerPreviewProps) => {
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [showTerminal, setShowTerminal] = useState(true);
  const [loadingState, setLoadingState] = useState({
    transforming: false,
    mounting: false,
    installing: false,
    starting: false,
    ready: false,
  });
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 4;
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [isSetupInProgress, setIsSetupInProgress] = useState(false);
  const [isServerRunning, setIsServerRunning] = useState(false);

  const terminalRef = useRef<any>(null);
  const startProcessRef = useRef<any>(null);
  const lastMountedProjectIdRef = useRef<string | null>(null);

  const resetSetupState = () => {
    setIsSetupComplete(false);
    setIsSetupInProgress(false);
    setPreviewUrl("");
    setCurrentStep(0);
    setIsServerRunning(false);
    setLoadingState({
      transforming: false,
      mounting: false,
      installing: false,
      starting: false,
      ready: false,
    });
  };

  // Stop: kills the dev server, clears preview, terminal stays alive
  const handleStopServer = () => {
    if (startProcessRef.current) {
      try {
        startProcessRef.current.kill();
      } catch (e) {}
      startProcessRef.current = null;
    }
    setPreviewUrl("");
    setIsServerRunning(false);
    setLoadingState((prev) => ({
      ...prev,
      starting: false,
      ready: false,
    }));
    if (terminalRef.current?.writeToTerminal) {
      terminalRef.current.writeToTerminal(
        "\r\n🛑 Development server stopped. Terminal remains active.\r\n"
      );
    }
  };

  // Restart: kills dev server, resets setup so setupContainer effect re-runs
  const handleRestartServer = () => {
    if (startProcessRef.current) {
      try {
        startProcessRef.current.kill();
      } catch (e) {}
      startProcessRef.current = null;
    }
    setSetupError(null);
    resetSetupState();
    if (terminalRef.current?.writeToTerminal) {
      terminalRef.current.writeToTerminal(
        "\r\n🔄 Restarting development server...\r\n"
      );
    }
  };

  // Reset setup state when playgroundId changes (navigated to a different project)
  useEffect(() => {
    if (playgroundId && lastMountedProjectIdRef.current && lastMountedProjectIdRef.current !== playgroundId) {
      if (startProcessRef.current) {
        try {
          startProcessRef.current.kill();
        } catch (e) {}
        startProcessRef.current = null;
      }
      resetSetupState();
    }
  }, [playgroundId]);

  useEffect(() => {
    if (forceResetup) {
      if (startProcessRef.current) {
        try {
          startProcessRef.current.kill();
        } catch (e) {}
        startProcessRef.current = null;
      }
      resetSetupState();
    }
  }, [forceResetup]);

  // Persistent server-ready listener
  useEffect(() => {
    if (!instance) return;

    const unsubscribe = instance.on("server-ready", (port: number, url: string) => {
      if (terminalRef.current?.writeToTerminal) {
        terminalRef.current.writeToTerminal(`🌐 Server ready at ${url}\r\n`);
      }
      setPreviewUrl(url);
      setIsServerRunning(true);
      setLoadingState((prev) => ({
        ...prev,
        starting: false,
        ready: true,
      }));
      setIsSetupComplete(true);
      setIsSetupInProgress(false);
    });

    return () => {
      unsubscribe();
    };
  }, [instance]);

  // Main setup effect
  useEffect(() => {
    async function setupContainer() {
      if (!instance || !templateData || isSetupComplete || isSetupInProgress) return;

      try {
        setIsSetupInProgress(true);
        setSetupError(null);

        // Kill any previously running start process
        if (startProcessRef.current) {
          try {
            startProcessRef.current.kill();
          } catch (e) {}
          startProcessRef.current = null;
        }

        // Transform template data
        setLoadingState((prev) => ({ ...prev, transforming: true }));
        setCurrentStep(1);

        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            "🔄 Transforming template data...\r\n"
          );
        }
        // @ts-ignore
        const files = transformToWebContainerFormat(templateData);
        setLoadingState((prev) => ({
          ...prev,
          transforming: false,
          mounting: true,
        }));
        setCurrentStep(2);

        // Mount Files to WebContainer
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            "📁 Mounting files to WebContainer...\r\n"
          );
        }
        await instance.mount(files);
        lastMountedProjectIdRef.current = playgroundId || "default";

        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            "✅ Files mounted successfully\r\n"
          );
        }
        setLoadingState((prev) => ({
          ...prev,
          mounting: false,
          installing: true,
        }));
        setCurrentStep(3);

        // Install dependencies
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            "📦 Installing dependencies...\r\n"
          );
        }
        const installProcess = await instance.spawn("npm", ["install"]);

        installProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              if (terminalRef.current?.writeToTerminal) {
                terminalRef.current.writeToTerminal(data);
              }
            },
          })
        );

        const installExitCode = await installProcess.exit;

        if (installExitCode !== 0) {
          throw new Error(
            `Failed to install dependencies. Exit code: ${installExitCode}`
          );
        }
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            "✅ Dependencies installed successfully\r\n"
          );
        }

        setLoadingState((prev) => ({
          ...prev,
          installing: false,
          starting: true,
        }));
        setCurrentStep(4);

        // Detect script in package.json
        let startScript = "dev";
        try {
          const pkgJsonStr = await instance.fs.readFile("package.json", "utf8");
          const pkgJson = JSON.parse(pkgJsonStr);
          const scripts = pkgJson.scripts || {};
          if (scripts.dev) {
            startScript = "dev";
          } else if (scripts.start) {
            startScript = "start";
          } else if (scripts.serve) {
            startScript = "serve";
          } else if (Object.keys(scripts).length > 0) {
            startScript = Object.keys(scripts)[0];
          }
        } catch (e) {}

        // Start The Server
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(
            `🚀 Starting development server (npm run ${startScript})...\r\n`
          );
        }

        const startProcess = await instance.spawn("npm", ["run", startScript]);
        startProcessRef.current = startProcess;

        // Handle start process output stream to terminal
        startProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              if (terminalRef.current?.writeToTerminal) {
                terminalRef.current.writeToTerminal(data);
              }
            },
          })
        );

        // Monitor the start process exit
        startProcess.exit.then((exitCode: number) => {
          if (startProcessRef.current === startProcess) {
            startProcessRef.current = null;
            setIsServerRunning(false);
          }
        });
      } catch (err) {
        console.error("Error setting up container:", err);
        const errorMessage = err instanceof Error ? err.message : String(err);
        if (terminalRef.current?.writeToTerminal) {
          terminalRef.current.writeToTerminal(`❌ Error: ${errorMessage}\r\n`);
        }
        setSetupError(errorMessage);
        setIsSetupInProgress(false);
        setLoadingState({
          transforming: false,
          mounting: false,
          installing: false,
          starting: false,
          ready: false,
        });
      }
    }

    setupContainer();
  }, [instance, templateData, isSetupComplete, isSetupInProgress, playgroundId]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md p-6 rounded-lg bg-gray-50 dark:bg-gray-900">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
          <h3 className="text-lg font-medium">Initializing WebContainer</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Setting up the environment for your project...
          </p>
        </div>
      </div>
    );
  }

  if (error || setupError) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-6 rounded-lg max-w-md">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="h-5 w-5" />
            <h3 className="font-semibold">Error</h3>
          </div>
          <p className="text-sm">{error || setupError}</p>
        </div>
      </div>
    );
  }

  const getStepIcon = (stepIndex: number) => {
    if (stepIndex < currentStep) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    } else if (stepIndex === currentStep) {
      return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
    } else {
      return <div className="h-5 w-5 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStepText = (stepIndex: number, label: string) => {
    const isActive = stepIndex === currentStep;
    const isComplete = stepIndex < currentStep;

    return (
      <span
        className={`text-sm font-medium ${
          isComplete
            ? "text-green-600"
            : isActive
            ? "text-blue-600"
            : "text-gray-500"
        }`}
      >
        {label}
      </span>
    );
  };

  return (
    <div className="h-full w-full flex flex-col relative">
      {/* Toolbar */}
      <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2 mb-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">WebContainer Preview</span>
          {loadingState.ready && <span className="text-xs text-muted-foreground">Ready</span>}
          {!loadingState.ready && isSetupInProgress && (
            <span className="text-xs text-muted-foreground">Setting up...</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setShowTerminal((v) => !v)}>
            {showTerminal ? "Hide Terminal" : "Show Terminal"}
          </Button>
          {isServerRunning ? (
            <Button size="sm" variant="outline" onClick={handleStopServer}>
              Stop
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRestartServer}
              disabled={!instance || isSetupInProgress}
            >
              {isSetupInProgress ? "Starting..." : "Start"}
            </Button>
          )}
          {isServerRunning && (
            <Button size="sm" variant="outline" onClick={handleRestartServer}>
              Restart
            </Button>
          )}
        </div>
      </div>

      {/* Preview content area */}
      <div className={`${showTerminal ? "flex-1 min-h-0" : "h-full"} flex flex-col`}>
        {!previewUrl ? (
          <>
            {/* Loading steps — only show when setup is in progress */}
            {isSetupInProgress && (
              <div className="w-full max-w-md p-6 m-5 rounded-lg bg-white dark:bg-zinc-800 shadow-sm mx-auto shrink-0">
                <Progress
                  value={(currentStep / totalSteps) * 100}
                  className="h-2 mb-6"
                />
                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3">
                    {getStepIcon(1)}
                    {getStepText(1, "Transforming template data")}
                  </div>
                  <div className="flex items-center gap-3">
                    {getStepIcon(2)}
                    {getStepText(2, "Mounting files")}
                  </div>
                  <div className="flex items-center gap-3">
                    {getStepIcon(3)}
                    {getStepText(3, "Installing dependencies")}
                  </div>
                  <div className="flex items-center gap-3">
                    {getStepIcon(4)}
                    {getStepText(4, "Starting development server")}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 min-h-0">
            <iframe
              src={previewUrl}
              className="w-full h-full border-none"
              title="WebContainer Preview"
              allow="cross-origin-isolated"
            />
          </div>
        )}
      </div>

      {/* Single terminal instance — always mounted, toggled via CSS */}
      <div
        className={`${previewUrl ? "h-64" : "flex-1"} border-t p-2`}
        style={showTerminal ? {} : { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}
      >
        <TerminalComponent
          ref={terminalRef}
          webContainerInstance={instance}
          theme="dark"
          className="h-full"
        />
      </div>
    </div>
  );
};

export default WebContainerPreview;