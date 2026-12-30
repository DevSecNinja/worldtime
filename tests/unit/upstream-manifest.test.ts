import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import moment from 'moment-timezone';
import { describe, expect, it } from 'vitest';

import manifest from '../../data/upstream/manifest.json';

async function installedVersion(packageName: string): Promise<string> {
  const packageJson = await readFile(
    resolve(process.cwd(), 'node_modules', packageName, 'package.json'),
    'utf8',
  );
  return (JSON.parse(packageJson) as { version: string }).version;
}

// The manifest is published as reference-data provenance, so each npm-backed
// source must name the version that is installed when the data is generated.
describe('upstream manifest', () => {
  it.each([
    ['ISO 3166 adapter', 'i18n-iso-countries'],
    ['tzdb browser metadata adapter', '@vvo/tzdb'],
    ['IANA transition compiler', 'moment-timezone'],
    ['Coordinate time-zone candidate data', '@photostructure/tz-lookup'],
  ])('records the installed version for %s (%s)', async (sourceName, packageName) => {
    const source = manifest.sources.find(({ name }) => name === sourceName);
    expect(source?.version.split(' / ')[0]).toBe(
      `${packageName} ${await installedVersion(packageName)}`,
    );
  });

  it('records the tzdb release bundled with moment-timezone', () => {
    const source = manifest.sources.find(({ name }) => name === 'IANA transition compiler');
    expect(source?.version.split(' / ')[1]).toBe(`tzdb ${moment.tz.dataVersion}`);
  });
});
