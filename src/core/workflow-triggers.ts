import { javascript } from 'projen';

const autoApproveWorkflowName = 'auto-approve';
const pullRequestLintWorkflowName = 'pull-request-lint';

/**
 * Activity types projen puts on the `auto-approve` trigger.
 *
 * `pull-request-lint` uses the same list plus `edited`.
 */
const pullRequestActivityTypes = Object.freeze([
  'labeled',
  'opened',
  'synchronize',
  'reopened',
  'ready_for_review',
] as const);

const pullRequestLintActivityTypes = Object.freeze([
  ...pullRequestActivityTypes,
  'edited',
] as const);

/**
 * Rewrites generated workflow triggers from `pull_request_target` to `pull_request`.
 *
 * GitHub Actions blocks `pull_request_target` on public repositories by default
 * since 2026-12-02. Projen still emits that event for `auto-approve` and
 * `pull-request-lint`, so those workflows fail at startup.
 * `merge_group` on `pull-request-lint` is left in place.
 * Missing workflows (GitHub disabled, auto-approve unset) are skipped.
 *
 * @param project - Node project whose generated workflows are rewritten.
 */
export const replacePullRequestTargetTriggers = (project: javascript.NodeProject): void => {
  replacePullRequestTarget(project, autoApproveWorkflowName, pullRequestActivityTypes);
  replacePullRequestTarget(project, pullRequestLintWorkflowName, pullRequestLintActivityTypes);
};

/**
 * Replaces the `pull_request_target` trigger on one workflow with `pull_request`.
 *
 * @param project - Node project that may contain the workflow.
 * @param workflowName - GitHub workflow name, such as `auto-approve`.
 * @param types - Activity types copied from projen's original trigger.
 */
const replacePullRequestTarget = (
  project: javascript.NodeProject,
  workflowName: string,
  types: readonly string[],
): void => {
  const workflow = project.github?.tryFindWorkflow(workflowName);
  const file = workflow?.file;
  if (!file) {
    return;
  }

  // TODO: Remove once projen generates `pull_request` instead of `pull_request_target`.
  file.addDeletionOverride('on.pull_request_target');
  file.addOverride('on.pull_request', {
    types: [...types],
  });
};
