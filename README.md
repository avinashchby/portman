# portman

Kill, scan, watch, and manage ports from a single CLI — no more grepping `lsof` by hand.

## Quick Start

```bash
npx @avinashchby/portman
```

## What It Does

Portman gives developers a unified command to inspect and control what is listening on their machine's ports. Instead of juggling `lsof`, `ss`, `netstat`, and `kill` manually, portman wraps those system calls into one cross-platform CLI with a colored table output. You can kill a port in one command, find a free port within a range, watch all active ports in a live-refreshing dashboard, and save/restore port layouts as named profiles.

## Features

- List all active listening ports with process name and PID
- Check a specific port and see what is using it
- Kill one or multiple ports in a single command (SIGTERM → SIGKILL on POSIX, `taskkill` on Windows)
- Find the next free port from 3000, or search within a custom range
- Live dashboard that refreshes every 2 seconds (`watch` command)
- Scan common dev port ranges: 3000–3999, 5000–5999, 8000–9999
- Save and restore port layout snapshots as named profiles
- Works on macOS, Linux, and Windows

## Usage

Show all active ports:
```bash
portman
```

Check a specific port:
```bash
portman 3000
```

Kill one or more ports:
```bash
portman kill 3000
portman kill 3000 8080 9000
```

Find the next free port (starting from 3000, or within a range):
```bash
portman free
portman free --range 8000-9000
```

Live dashboard of all active ports (refreshes every 2s):
```bash
portman watch
```

Scan common dev port ranges (3000–3999, 5000–5999, 8000–9999):
```bash
portman scan
```

Save the current port layout as a named profile and reload it later:
```bash
portman save work
portman load work
```

## Example Output

```
portman
```
```
┌──────┬───────────┬───────┬────────┐
│ Port │ Process   │ PID   │ Status │
├──────┼───────────┼───────┼────────┤
│ 3000 │ node      │ 12345 │ LISTEN │
│ 5173 │ vite      │ 23456 │ LISTEN │
│ 8080 │ python3   │ 34567 │ LISTEN │
└──────┴───────────┴───────┴────────┘
```

```
portman kill 3000
```
```
✓ Killed node (PID 12345) on port 3000
```

```
portman free --range 8000-9000
```
```
Free port found: 8081
```

## Installation

```bash
npm install -g @avinashchby/portman
# or
npx @avinashchby/portman
```

## License

MIT
