/** Information about a process listening on a port */
export interface PortInfo {
  port: number;
  process: string;
  pid: number;
  status: string;
  protocol?: string;
}

/** A saved port layout profile */
export interface Profile {
  name: string;
  ports: PortInfo[];
  savedAt: string;
}

/** Platform detection */
export type Platform = 'darwin' | 'linux' | 'win32';
