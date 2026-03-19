import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Profile } from './types';
import { listPorts } from './scanner';

/** Absolute path to the profiles storage directory. */
const profilesDir = path.join(os.homedir(), '.portman', 'profiles');

/** Ensure the profiles directory exists. */
async function ensureDir(): Promise<void> {
  await fs.promises.mkdir(profilesDir, { recursive: true });
}

/** Resolve the JSON file path for a given profile name. */
function profilePath(name: string): string {
  return path.join(profilesDir, `${name}.json`);
}

/**
 * Save the current port layout as a named profile.
 * Overwrites any existing profile with the same name.
 */
export async function saveProfile(name: string): Promise<void> {
  await ensureDir();
  const ports = await listPorts();
  const profile: Profile = {
    name,
    ports,
    savedAt: new Date().toISOString(),
  };
  await fs.promises.writeFile(profilePath(name), JSON.stringify(profile, null, 2), 'utf8');
}

/**
 * Load a saved profile by name.
 * Returns null if the profile does not exist or cannot be parsed.
 */
export async function loadProfile(name: string): Promise<Profile | null> {
  try {
    const raw = await fs.promises.readFile(profilePath(name), 'utf8');
    return JSON.parse(raw) as Profile;
  } catch (err: unknown) {
    if (isNodeError(err) && err.code === 'ENOENT') return null;
    if (err instanceof SyntaxError) return null;
    throw err;
  }
}

/**
 * List all saved profile names (filenames without the .json extension).
 */
export async function listProfiles(): Promise<string[]> {
  await ensureDir();
  const entries = await fs.promises.readdir(profilesDir);
  return entries
    .filter(f => f.endsWith('.json'))
    .map(f => f.slice(0, -'.json'.length));
}

/** Type guard for Node.js filesystem errors. */
function isNodeError(err: unknown): err is NodeJS.ErrnoException {
  return err instanceof Error && 'code' in err;
}
