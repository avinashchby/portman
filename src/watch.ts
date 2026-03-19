import { listPorts } from "./scanner";
import { formatTable } from "./table";

/**
 * Start a live-refreshing terminal dashboard of active ports.
 *
 * @param intervalMs - Refresh interval in milliseconds (default: 2000)
 */
export function startWatch(intervalMs: number = 2000): void {
  const intervalSec = Math.round(intervalMs / 1000);

  async function refresh(): Promise<void> {
    console.clear();

    const now = new Date();
    const timestamp = now.toTimeString().slice(0, 8); // HH:MM:SS
    console.log(`🔍 Port Monitor — Last updated: ${timestamp}`);
    console.log();

    try {
      const ports = await listPorts();
      if (ports.length === 0) {
        console.log("No active ports found");
      } else {
        console.log(formatTable(ports));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Error fetching ports: ${message}`);
    }

    console.log();
    console.log(`Press Ctrl+C to exit | Refreshing every ${intervalSec}s`);
  }

  // Run immediately, then on each interval tick
  refresh();
  const timer = setInterval(refresh, intervalMs);

  process.on("SIGINT", () => {
    clearInterval(timer);
    console.log("\nStopped watching.");
    process.exit(0);
  });
}
