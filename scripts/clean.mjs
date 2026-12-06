import { rmSync } from 'node:fs';

// Removes a build folder, relative to the repo root: `dist` by default,
// or the folder given, such as `packages/native-a11y/dist`.
const target = process.argv[2] ?? 'dist';
rmSync(new URL(`../${target}`, import.meta.url), { recursive: true, force: true });
