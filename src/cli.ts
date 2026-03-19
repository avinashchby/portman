#!/usr/bin/env node

import { Command } from 'commander';
import { listPorts, checkPort, scanCommonPorts } from './scanner';
import { killPort, killPorts } from './killer';
import { findFreePort, findFreePortInRange } from './free';
import { saveProfile, loadProfile } from './profiles';
import { printTable } from './table';
import { startWatch } from './watch';

const chalk = require('chalk');

const program = new Command();

program
  .name('portman')
  .description('Port management utility for developers')
  .version('0.1.0');

/** Default command: show all ports or check a specific port */
program
  .argument('[port]', 'check a specific port')
  .action(async (port?: string) => {
    if (port) {
      const info = await checkPort(parseInt(port, 10));
      if (info) {
        printTable([info]);
      } else {
        console.log(chalk.green(`Port ${port} is free!`));
      }
    } else {
      const ports = await listPorts();
      printTable(ports);
    }
  });

/** Kill processes on one or more ports */
program
  .command('kill <ports...>')
  .description('kill processes on specified ports')
  .action(async (ports: string[]) => {
    const portNums = ports.map((p) => parseInt(p, 10));
    const results = await killPorts(portNums);
    for (const r of results) {
      if (r.success) {
        console.log(
          chalk.green(`✓ Killed ${r.process} (PID ${r.pid}) on port ${r.port}`)
        );
      } else {
        console.log(chalk.red(`✗ Port ${r.port}: ${r.error}`));
      }
    }
  });

/** Find a free port */
program
  .command('free')
  .description('find next available port')
  .option('--range <range>', 'port range (e.g., 8000-9000)')
  .action(async (opts: { range?: string }) => {
    if (opts.range) {
      const [start, end] = opts.range.split('-').map(Number);
      const port = await findFreePortInRange(start, end);
      if (port) {
        console.log(chalk.green(`Free port found: ${port}`));
      } else {
        console.log(chalk.red(`No free port in range ${start}-${end}`));
      }
    } else {
      const port = await findFreePort();
      console.log(chalk.green(`Free port found: ${port}`));
    }
  });

/** Live dashboard */
program
  .command('watch')
  .description('live dashboard of all active ports')
  .action(() => {
    startWatch();
  });

/** Save current port layout */
program
  .command('save <name>')
  .description('save current port layout as named profile')
  .action(async (name: string) => {
    await saveProfile(name);
    console.log(chalk.green(`Profile "${name}" saved!`));
  });

/** Load a saved profile */
program
  .command('load <name>')
  .description('show saved port layout')
  .action(async (name: string) => {
    const profile = await loadProfile(name);
    if (profile) {
      console.log(
        chalk.cyan(`Profile: ${profile.name}`) +
          chalk.gray(` (saved ${profile.savedAt})`)
      );
      printTable(profile.ports);
    } else {
      console.log(chalk.red(`Profile "${name}" not found`));
    }
  });

/** Scan common dev ports */
program
  .command('scan')
  .description('scan common dev ports (3000-3999, 5000-5999, 8000-9999)')
  .action(async () => {
    console.log(chalk.cyan('Scanning common dev ports...'));
    const ports = await scanCommonPorts();
    printTable(ports);
  });

program.parse();
