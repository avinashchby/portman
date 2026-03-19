import { listPorts, checkPort, scanCommonPorts } from './scanner';

describe('listPorts', () => {
  it('returns an array of PortInfo objects', async () => {
    const ports = await listPorts();
    expect(Array.isArray(ports)).toBe(true);
    for (const p of ports) {
      expect(typeof p.port).toBe('number');
      expect(typeof p.process).toBe('string');
      expect(typeof p.pid).toBe('number');
      expect(typeof p.status).toBe('string');
    }
  });

  it('returns ports sorted in ascending order', async () => {
    const ports = await listPorts();
    for (let i = 1; i < ports.length; i++) {
      expect(ports[i].port).toBeGreaterThanOrEqual(ports[i - 1].port);
    }
  });
});

describe('checkPort', () => {
  it('returns null for a port unlikely to be in use', async () => {
    const result = await checkPort(59999);
    // 59999 is unlikely to be in use; this might be flaky but works in practice
    expect(result).toBeNull();
  });
});

describe('scanCommonPorts', () => {
  it('only returns ports in dev ranges', async () => {
    const ports = await scanCommonPorts();
    for (const p of ports) {
      const inRange =
        (p.port >= 3000 && p.port <= 3999) ||
        (p.port >= 5000 && p.port <= 5999) ||
        (p.port >= 8000 && p.port <= 9999);
      expect(inRange).toBe(true);
    }
  });
});
