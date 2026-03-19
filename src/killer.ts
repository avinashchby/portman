import { execFile } from 'child_process';
import { promisify } from 'util';
import { checkPort } from './scanner';

const execFileAsync = promisify(execFile);

/** Result of a single port kill attempt. */
export interface KillResult {
  success: boolean;
  pid?: number;
  process?: string;
  error?: string;
}

/** Result of a kill attempt with its port included. */
export interface KillPortResult extends KillResult {
  port: number;
}

/** Wait for a given number of milliseconds. */
function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Send SIGTERM, wait 500ms, escalate to SIGKILL if the process persists. */
async function killPosix(pid: number): Promise<void> {
  process.kill(pid, 'SIGTERM');
  await delay(500);

  try {
    // Signal 0 checks existence without killing; throws if process is gone.
    process.kill(pid, 0);
    process.kill(pid, 'SIGKILL');
  } catch {
    // Process already exited — nothing more to do.
  }
}

/** Force-terminate a process on Windows using taskkill. */
async function killWindows(pid: number): Promise<void> {
  await execFileAsync('taskkill', ['/PID', String(pid), '/F']);
}

/**
 * Kill the process listening on the given port.
 * Checks via `checkPort` first; returns an error result if nothing is found.
 */
export async function killPort(port: number): Promise<KillResult> {
  let info;
  try {
    info = await checkPort(port);
  } catch (err) {
    return { success: false, error: `Failed to check port: ${String(err)}` };
  }

  if (!info) {
    return { success: false, error: 'No process found on port' };
  }

  const { pid, process: processName } = info;

  try {
    if (process.platform === 'win32') {
      await killWindows(pid);
    } else {
      await killPosix(pid);
    }
    return { success: true, pid, process: processName };
  } catch (err) {
    return { success: false, pid, process: processName, error: String(err) };
  }
}

/**
 * Kill processes on multiple ports concurrently.
 * Each entry in the returned array corresponds to the port at the same index.
 */
export async function killPorts(ports: number[]): Promise<KillPortResult[]> {
  const results = await Promise.all(
    ports.map(async port => {
      const result = await killPort(port);
      return { port, ...result };
    })
  );
  return results;
}
