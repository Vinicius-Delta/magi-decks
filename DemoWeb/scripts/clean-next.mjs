import { existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const nextDir = resolve(process.cwd(), '.next');

if (existsSync(nextDir)) {
  rmSync(nextDir, { recursive: true, force: true });
  console.log(`Removed ${nextDir}`);
} else {
  console.log(`No .next directory at ${nextDir}`);
}
