// Minimal Node.js type shims so the build script type-checks without
// @types/node (the project intentionally has no dependency beyond
// typescript, esbuild, and sharp). Only the surface build/build.ts uses
// is declared, loosely typed on purpose.

declare const process: {
  argv: string[];
  env: Record<string, string | undefined>;
  cwd(): string;
  exit(code?: number): never;
  exitCode: number | undefined;
};

declare const __dirname: string;

declare module "node:fs" {
  const fs: any;
  export default fs;
}

declare module "node:path" {
  const path: any;
  export default path;
}

declare module "node:crypto" {
  const crypto: any;
  export default crypto;
}

declare module "node:http" {
  const http: any;
  export default http;
}

declare module "sharp" {
  const sharp: any;
  export default sharp;
}

declare module "esbuild" {
  const esbuild: any;
  export default esbuild;
}
