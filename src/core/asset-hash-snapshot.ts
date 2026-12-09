import type { awscdk } from 'projen';

/**
 * Published module Jest loads for CDK snapshot hashing.
 *
 * `src/core/asset-hash-serializer.ts` compiles to this file.
 * The npm package excludes `src/` and ships `lib/`.
 */
export const assetHashSnapshotSerializer =
  '@gammarers/projen-projects/lib/core/asset-hash-serializer.js';

/**
 * Points Jest snapshot serializers at {@link assetHashSnapshotSerializer}.
 *
 * Lambda asset keys include a content hash of the bundle. Replacing that
 * hash keeps CDK snapshots stable across bundle rebuilds.
 * When Jest is disabled, the project is left unchanged.
 *
 * @param project - CDK construct library that receives the serializer.
 */
export const addAssetHashSnapshotSerializer = (project: awscdk.AwsCdkConstructLibrary): void => {
  if (!project.jest) {
    return;
  }

  const serializers = project.jest.config.snapshotSerializers ?? [];
  // A caller-supplied entry stays where they put it.
  if (serializers.includes(assetHashSnapshotSerializer)) {
    return;
  }

  project.jest.config.snapshotSerializers = [
    ...serializers,
    assetHashSnapshotSerializer,
  ];
};
