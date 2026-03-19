import Table from 'cli-table3';
import { PortInfo } from './types';

// chalk v4 is CommonJS — must use require
// eslint-disable-next-line @typescript-eslint/no-var-requires
const chalk = require('chalk');

/**
 * Formats an array of PortInfo records into a colored terminal table string.
 */
export function formatTable(ports: PortInfo[]): string {
  const table = new Table({
    head: [
      chalk.cyan.bold('Port'),
      chalk.white.bold('Process'),
      chalk.yellow.bold('PID'),
      chalk.white.bold('Status'),
    ],
  });

  for (const entry of ports) {
    const status =
      entry.status === 'LISTEN'
        ? chalk.green(entry.status)
        : chalk.red(entry.status);

    table.push([
      chalk.cyan(String(entry.port)),
      chalk.bold(entry.process),
      chalk.yellow(String(entry.pid)),
      status,
    ]);
  }

  return table.toString();
}

/**
 * Prints the formatted port table to stdout.
 * Prints a notice if no ports are provided.
 */
export function printTable(ports: PortInfo[]): void {
  if (ports.length === 0) {
    console.log(chalk.yellow('No active ports found.'));
    return;
  }
  console.log(formatTable(ports));
}
