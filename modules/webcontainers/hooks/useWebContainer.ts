import { useState, useEffect, useCallback, useRef } from "react";
import { WebContainer } from "@webcontainer/api";

interface UseWebContaierReturn {
  serverUrl: string | null;
  isLoading: boolean;
  error: string | null;
  instance: WebContainer | null;
  writeFileSync: (path: string, content: string) => Promise<void>;
  destroy: () => void;
  restart: () => Promise<void>;
}

export const useWebContainer = (): UseWebContaierReturn => {
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [instance, setInstance] = useState<WebContainer | null>(null);
  const instanceRef = useRef<WebContainer | null>(null);
  const bootIdRef = useRef(0);
  const mountedRef = useRef(true);

  const bootWebContainer = useCallback(async () => {
    const bootId = ++bootIdRef.current;

    try {
      setIsLoading(true);
      setError(null);

      const webcontainerInstance = await WebContainer.boot();

      if (!mountedRef.current || bootId !== bootIdRef.current) {
        webcontainerInstance.teardown();
        return;
      }

      instanceRef.current = webcontainerInstance;
      setInstance(webcontainerInstance);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to initialize WebContainer:", error);
      if (mountedRef.current && bootId === bootIdRef.current) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to initialize WebContainer"
        );
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void bootWebContainer();

    return () => {
      mountedRef.current = false;
      bootIdRef.current += 1;
      if (instanceRef.current) {
        instanceRef.current.teardown();
        instanceRef.current = null;
      }
    };
  }, [bootWebContainer]);

  const writeFileSync = useCallback(
    async (path: string, content: string): Promise<void> => {
      if (!instance) {
        throw new Error("WebContainer instance is not available");
      }

      try {
        const pathParts = path.split("/");
        const folderPath = pathParts.slice(0, -1).join("/");

        if (folderPath) {
          await instance.fs.mkdir(folderPath, { recursive: true }); // Create folder structure recursively
        }

        await instance.fs.writeFile(path, content);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to write file";
        console.error(`Failed to write file at ${path}:`, err);
        throw new Error(`Failed to write file at ${path}: ${errorMessage}`);
      }
    },
    [instance]
  );

  const destroy = useCallback(() => {
    bootIdRef.current += 1;

    if (instanceRef.current) {
      instanceRef.current.teardown();
      instanceRef.current = null;
    }

    setInstance(null);
    setServerUrl(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const restart = useCallback(async () => {
    if (instanceRef.current) {
      instanceRef.current.teardown();
      instanceRef.current = null;
    }

    setInstance(null);
    setServerUrl(null);
    setError(null);

    await bootWebContainer();
  }, [bootWebContainer]);

  return { serverUrl, isLoading, error, instance, writeFileSync, destroy, restart };
};