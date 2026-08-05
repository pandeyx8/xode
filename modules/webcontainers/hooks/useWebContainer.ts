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

let webcontainerPromise: Promise<WebContainer> | null = null;

async function getWebContainerSingleton(): Promise<WebContainer> {
  if (!webcontainerPromise) {
    webcontainerPromise = WebContainer.boot().catch((err) => {
      webcontainerPromise = null;
      throw err;
    });
  }
  return webcontainerPromise;
}

export const useWebContainer = (): UseWebContaierReturn => {
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [instance, setInstance] = useState<WebContainer | null>(null);
  const mountedRef = useRef(true);

  const bootWebContainer = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const webcontainerInstance = await getWebContainerSingleton();

      if (!mountedRef.current) {
        return;
      }

      setInstance(webcontainerInstance);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to initialize WebContainer:", error);
      if (mountedRef.current) {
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
    setServerUrl(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const restart = useCallback(async () => {
    setServerUrl(null);
    setError(null);
    await bootWebContainer();
  }, [bootWebContainer]);

  return { serverUrl, isLoading, error, instance, writeFileSync, destroy, restart };
};