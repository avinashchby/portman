import { execFile } from 'child_process';
import { promisify } from 'util';
import { PortInfo } from './types';

const execFileAsync = promisify(execFile);

/** Run a command and return stdout, or empty string on failure. */
async function run(cmd: string, args: string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync(cmd, args);
    return stdout;
  } catch {
    return '';
  }
}

/** Parse `lsof -iTCP -sTCP:LISTEN -nP` output into PortInfo[]. */
function parseLsof(output: string): PortInfo[] {
  const results: PortInfo[] = [];
  for (const line of output.split('\n').slice(1)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 9) continue;
    const name = parts[8];
    const portMatch = name.match(/:(\d+)$/);
    if (!portMatch) continue;
    const port = parseInt(portMatch[1], 10);
    const pid = parseInt(parts[1], 10);
    if (isNaN(port) || isNaN(pid)) continue;
    results.push({ port, process: parts[0], pid, status: 'LISTEN', protocol: 'TCP' });
  }
  return results;
}

/** Parse `ss -tlnp` output into PortInfo[]. */
function parseSs(output: string): PortInfo[] {
  const results: PortInfo[] = [];
  for (const line of output.split('\n').slice(1)) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 6) continue;
    const addrPort = parts[3];
    const portMatch = addrPort.match(/:(\d+)$/);
    if (!portMatch) continue;
    const port = parseInt(portMatch[1], 10);
    if (isNaN(port)) continue;
    const procField = parts[5] ?? '';
    const nameMatch = procField.match(/comm="([^"]+)"/);
    const pidMatch = procField.match(/pid=(\d+)/);
    const process = nameMatch ? nameMatch[1] : 'unknown';
    const pid = pidMatch ? parseInt(pidMatch[1], 10) : 0;
    results.push({ port, process, pid, status: 'LISTEN', protocol: 'TCP' });
  }
  return results;
}

/** Parse `netstat -ano` output (Windows) into PortInfo[]. */
function parseNetstat(output: string): PortInfo[] {
  const results: PortInfo[] = [];
  for (const line of output.split('\n')) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 5 || parts[3] !== 'LISTENING') continue;
    const addrPort = parts[1];
    const portMatch = addrPort.match(/:(\d+)$/);
    if (!portMatch) continue;
    const port = parseInt(portMatch[1], 10);
    const pid = parseInt(parts[4], 10);
    if (isNaN(port) || isNaN(pid)) continue;
    results.push({ port, process: 'unknown', pid, status: 'LISTEN', protocol: 'TCP' });
  }
  return results;
}

/** Deduplicate by port (keep first), then sort ascending. */
function dedupeAndSort(ports: PortInfo[]): PortInfo[] {
  const seen = new Set<number>();
  const unique = ports.filter(p => {
    if (seen.has(p.port)) return false;
    seen.add(p.port);
    return true;
  });
  return unique.sort((a, b) => a.port - b.port);
}

/** Fetch all listening ports for the current platform. */
async function fetchAll(): Promise<PortInfo[]> {
  const platform = process.platform;

  if (platform === 'darwin') {
    const out = await run('lsof', ['-iTCP', '-sTCP:LISTEN', '-nP']);
    return parseLsof(out);
  }

  if (platform === 'linux') {
    const ssOut = await run('ss', ['-tlnp']);
    if (ssOut.trim()) return parseSs(ssOut);
    const lsofOut = await run('lsof', ['-iTCP', '-sTCP:LISTEN', '-nP']);
    return parseLsof(lsofOut);
  }

  if (platform === 'win32') {
    const out = await run('netstat', ['-ano']);
    return parseNetstat(out);
  }

  return [];
}

/** List all ports currently in use with process info. */
export async function listPorts(): Promise<PortInfo[]> {
  const ports = await fetchAll();
  return dedupeAndSort(ports);
}

/** Check whether a specific port is in use. */
export async function checkPort(port: number): Promise<PortInfo | null> {
  const ports = await fetchAll();
  return ports.find(p => p.port === port) ?? null;
}

/** Scan common dev port ranges: 3000–3999, 5000–5999, 8000–9999. */
export async function scanCommonPorts(): Promise<PortInfo[]> {
  const ports = await fetchAll();
  const inRange = ports.filter(p =>
    (p.port >= 3000 && p.port <= 3999) ||
    (p.port >= 5000 && p.port <= 5999) ||
    (p.port >= 8000 && p.port <= 9999)
  );
  return dedupeAndSort(inRange);
}
