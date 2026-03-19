import * as net from "net";

const MAX_PORT = 65535;

/**
 * Tests whether a given port is available by attempting to listen on it.
 * Returns true if free, false if in use or on unexpected error.
 */
function isPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", (err: NodeJS.ErrnoException) => {
      if (err.code === "EADDRINUSE") {
        resolve(false);
      } else {
        // Treat unexpected errors as not free to avoid using a broken port.
        resolve(false);
      }
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
}

/**
 * Finds the next available port starting from `startFrom` (default 3000).
 * Searches sequentially up to port 65535.
 * Throws if no free port is found within the range.
 */
export async function findFreePort(startFrom: number = 3000): Promise<number> {
  for (let port = startFrom; port <= MAX_PORT; port++) {
    if (await isPortFree(port)) {
      return port;
    }
  }
  throw new Error(
    `No free port found between ${startFrom} and ${MAX_PORT}`
  );
}

/**
 * Finds the first available port in the inclusive range [start, end].
 * Returns null if no port in the range is free.
 */
export async function findFreePortInRange(
  start: number,
  end: number
): Promise<number | null> {
  const upper = Math.min(end, MAX_PORT);
  for (let port = start; port <= upper; port++) {
    if (await isPortFree(port)) {
      return port;
    }
  }
  return null;
}
