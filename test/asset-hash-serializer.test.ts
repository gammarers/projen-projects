import { serialize, test as isAssetZipHash } from '../src/core/asset-hash-serializer';

const hexZip = (unit: string): string => `${unit.repeat(64 / unit.length)}.zip`;

describe('asset hash snapshot serializer', () => {
  test.each([
    { label: '64 hex zip', value: hexZip('a'), expected: true },
    { label: 'mixed case zip', value: `${'A'.repeat(32)}${'f'.repeat(32)}.zip`, expected: true },
    { label: 'hash inside text', value: `s3://${hexZip('ab')}`, expected: true },
    { label: '63 hex', value: `${'a'.repeat(63)}.zip`, expected: false },
    { label: 'dot is literal', value: `${'a'.repeat(64)}Xzip`, expected: false },
    { label: 'no zip suffix', value: 'a'.repeat(64), expected: false },
    { label: 'empty string', value: '', expected: false },
  ])('matches strings: $label', ({ value, expected }) => {
    expect(isAssetZipHash(value)).toBe(expected);
  });

  test.each([
    null,
    undefined,
    1,
    { S3Key: hexZip('a') },
  ])('rejects non-strings: %p', (value) => {
    expect(isAssetZipHash(value)).toBe(false);
  });

  test('replaces every asset zip hash and quotes the string', () => {
    const first = hexZip('ab');
    const second = hexZip('cd');

    expect(serialize(`before ${first} middle ${second}`)).toBe(
      '"before <ASSET_HASH>.zip middle <ASSET_HASH>.zip"',
    );
  });

  test('escapes the text around a hash', () => {
    expect(serialize(`say "hi" ${hexZip('a')}`)).toBe(
      '"say \\"hi\\" <ASSET_HASH>.zip"',
    );
  });
});
