import { formatTable, printTable } from './table';
import { PortInfo } from './types';

describe('formatTable', () => {
  it('formats port info into a table string', () => {
    const ports: PortInfo[] = [
      { port: 3000, process: 'node', pid: 1234, status: 'LISTEN' },
      { port: 5432, process: 'postgres', pid: 5678, status: 'LISTEN' },
    ];
    const result = formatTable(ports);
    expect(result).toContain('3000');
    expect(result).toContain('node');
    expect(result).toContain('1234');
    expect(result).toContain('LISTEN');
  });

  it('returns a string even for empty array', () => {
    const result = formatTable([]);
    expect(typeof result).toBe('string');
  });
});

describe('printTable', () => {
  it('prints "No active ports found." for empty array', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation();
    printTable([]);
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('No active ports'));
    spy.mockRestore();
  });
});
