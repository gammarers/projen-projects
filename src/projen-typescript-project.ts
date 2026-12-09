import { typescript } from 'projen';
import { addDevContainer } from './core/devcontainer';
import { addEditorConfig } from './core/editor-config';
import { addEslintConfig } from './core/eslint-config';
import { createSharedTypeScriptProjectDefaults, sharedAuthor } from './core/shared-project-defaults';
import { replacePullRequestTargetTriggers } from './core/workflow-triggers';

/**
 * Options for {@link ProjenTypeScriptProject}.
 *
 * Extends {@link typescript.TypeScriptProjectOptions} while requiring
 * `name` and `repositoryUrl`. Projen's `repository` option is omitted;
 * `repositoryUrl` is mapped to it.
 */
export interface ProjenTypeScriptProjectOptions extends Partial<
  Omit<typescript.TypeScriptProjectOptions, 'name' | 'repository'>
> {
  /**
   * The name of the package.
   */
  readonly name: string;

  /**
   * Git repository URL.
   */
  readonly repositoryUrl: string;
}

/**
 * A projen project type for TypeScript packages with shared defaults
 * such as author, Node versions, GitHub app credentials, EditorConfig, ESLint, and a Dev Container.
 *
 * `auto-approve` and `pull-request-lint` trigger on `pull_request`.
 * GitHub Actions blocks `pull_request_target` on public repositories by default.
 */
export class ProjenTypeScriptProject extends typescript.TypeScriptProject {

  /**
   * Creates a new TypeScript project with opinionated defaults.
   *
   * @param options - Project options. Required fields are `name` and `repositoryUrl`.
   */
  constructor(options: ProjenTypeScriptProjectOptions) {
    const { repositoryUrl, ...rest } = options;

    super({
      ...createSharedTypeScriptProjectDefaults(),
      authorName: sharedAuthor.name,
      authorEmail: sharedAuthor.email,
      ...rest,
      repository: repositoryUrl,
      // This type writes .devcontainer itself, so projen's Dev Container is not used.
      devContainer: false,
    });

    addEditorConfig(this);
    addEslintConfig(this);
    addDevContainer(this);
    replacePullRequestTargetTriggers(this);
  }
}
