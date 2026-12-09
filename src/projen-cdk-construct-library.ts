import { awscdk } from 'projen';
import { addAssetHashSnapshotSerializer } from './core/asset-hash-snapshot';
import { addDevContainer } from './core/devcontainer';
import { addEditorConfig } from './core/editor-config';
import { addEslintConfig } from './core/eslint-config';
import { createSharedLambdaOptions } from './core/lambda-options';
import {
  createSharedTypeScriptProjectDefaults,
  sharedAuthor,
  sharedJsiiVersion,
} from './core/shared-project-defaults';
import { replacePullRequestTargetTriggers } from './core/workflow-triggers';

// export const PROJEN_VERSION = "~0.91.1";

/**
 * Options for {@link ProjenCdkConstructLibrary}.
 *
 * Extends {@link awscdk.AwsCdkConstructLibraryOptions} while requiring
 * `name`, `repositoryUrl`, and `cdkVersion`.
 * Projen's `repository` option is omitted: jsii derives it from `repositoryUrl`,
 * and passing `repository` would override that derived value.
 */
export interface ProjenCdkConstructLibraryOptions extends Partial<
  Omit<awscdk.AwsCdkConstructLibraryOptions, 'cdkVersion' | 'name' | 'repositoryUrl' | 'repository'>
> {
  /**
   * The name of the package.
   */
  readonly name: string;

  /**
   * Git repository URL.
   */
  readonly repositoryUrl: string;

  /**
   * The version of the AWS CDK to use.
   */
  readonly cdkVersion: string;
}

/**
 * A projen project type for AWS CDK construct libraries with shared defaults
 * such as author, Node versions, GitHub app credentials, EditorConfig, ESLint, a Dev Container, and Lambda handler defaults.
 *
 * Jest snapshots replace Lambda asset zip hashes with `<ASSET_HASH>.zip`.
 * `auto-approve` and `pull-request-lint` trigger on `pull_request`.
 * GitHub Actions blocks `pull_request_target` on public repositories by default.
 */
export class ProjenCdkConstructLibrary extends awscdk.AwsCdkConstructLibrary {

  /**
   * Creates a new AWS CDK construct library project with opinionated defaults.
   *
   * @param options - Project options. Required fields are `name`, `repositoryUrl`,
   * and `cdkVersion`.
   */
  constructor(options: ProjenCdkConstructLibraryOptions) {
    super({
      ...createSharedTypeScriptProjectDefaults(),
      author: sharedAuthor.name,
      authorAddress: sharedAuthor.email,
      jsiiVersion: sharedJsiiVersion,
      lambdaOptions: createSharedLambdaOptions(),
      ...options,
      // This type writes .devcontainer itself, so projen's Dev Container is not used.
      devContainer: false,
      // release: true,
      // staleOptions: {
      //   pullRequest: {
      //     daysBeforeStale: 90,
      //     daysBeforeClose: 30,
      //     ...options.staleOptions?.pullRequest,
      //   },
      //   issues: {
      //     daysBeforeStale: 180,
      //     daysBeforeClose: 30,
      //     ...options.staleOptions?.pullRequest,
      //   },
      //   ...options.staleOptions,
      // },
      // gitignore: [...(options.gitignore || [])],
    });
    addEditorConfig(this);
    addEslintConfig(this);
    addDevContainer(this);
    addAssetHashSnapshotSerializer(this);
    replacePullRequestTargetTriggers(this);
  }
}
