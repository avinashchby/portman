import * as net from 'net';
import { findFreePort, findFreePortInRange } from './free';

describe('findFreePort', () => {
  it('returns a port number >= 3000 by default', async () => {
    const port = await findFreePort();
    expect(port).toBeGreaterThanOrEqual(3000);
    expect(port).toBeLessThanOrEqual(65535);
  });

  it('respects startFrom parameter', async () => {
    const port = await findFreePort(9000);
    expect(port).toBeGreaterThanOrEqual(9000);
  });

  it('skips ports that are in use', async () => {
    const server = net.createServer();
    await new Promise<void>((resolve) => server.listen(19876, '127.0.0.1', resolve));
    try {
      const port = await findFreePort(19876);
      expect(port).toBeGreaterThan(19876);
    } finally {
      server.close();
    }
  });
});

describe('findFreePortInRange', () => {
  it('finds a free port in a valid range', async () => {
    const port = await findFreePortInRange(40000, 40100);
    expect(port).not.toBeNull();
    expect(port!).toBeGreaterThanOrEqual(40000);
    expect(port!).toBeLessThanOrEqual(40100);
  });

  it('returns null when entire range is occupied', async () => {
    // Occupy a single-port range
    const server = net.createServer();
    await new Promise<void>((resolve) => server.listen(19999, '127.0.0.1', resolve));
    try {
      const port = await findFreePortInRange(19999, 19999);
      expect(port).toBeNull();
    } finally {
      server.close();
    }
  });
});
