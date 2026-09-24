import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = 'dist/client';
const prefix = '/fandian-fit';
const textExtensions = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.xml', '.webmanifest']);

async function rewrite(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await rewrite(path);
      continue;
    }

    const extension = path.slice(path.lastIndexOf('.'));
    if (!textExtensions.has(extension)) continue;

    const original = await readFile(path, 'utf8');
    const updated = original
      .replace(/(?<![A-Za-z0-9:])\/_next\//g, `${prefix}/_next/`)
      .replace(/(?<![A-Za-z0-9:])\/images\//g, `${prefix}/images/`)
      .replace(/(?<![A-Za-z0-9:])\/favicon\.svg/g, `${prefix}/favicon.svg`);
    if (updated !== original) await writeFile(path, updated);
  }
}

await rewrite(root);
