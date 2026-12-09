// SHA-256 asset keys from CDK Lambda bundling, such as `abcd...ef.zip`.
const assetZipHash = /[A-Fa-f0-9]{64}\.zip/;

/**
 * Placeholder written in place of a Lambda asset zip hash.
 *
 * `0123...abcd.zip` becomes `<ASSET_HASH>.zip`.
 */
const assetHashPlaceholder = '<ASSET_HASH>.zip';

/**
 * Jest snapshot serializer predicate.
 *
 * Pretty-format visits nested strings on their own, so a CloudFormation
 * template matches here only on values that contain an asset zip name.
 *
 * @param val - Value Jest is about to print.
 * @returns Whether this serializer should print `val`.
 */
export const test = (val: unknown): boolean =>
  typeof val === 'string' && assetZipHash.test(val);

/**
 * Replaces each 64-character asset hash so a bundle rebuild does not
 * change the snapshot text.
 *
 * @param val - String that {@link test} accepted.
 * @returns Snapshot text for `val`.
 */
export const serialize = (val: string): string =>
  JSON.stringify(val).replace(new RegExp(assetZipHash.source, 'g'), assetHashPlaceholder);
