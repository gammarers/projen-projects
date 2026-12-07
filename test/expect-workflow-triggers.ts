const pullRequestActivityTypes = [
  'labeled',
  'opened',
  'synchronize',
  'reopened',
  'ready_for_review',
];

const triggerBlock = (types: readonly string[]): string => {
  const lines = types.map((type) => `      - ${type}`);
  return ['  pull_request:', '    types:', ...lines].join('\n');
};

/**
 * Asserts that synthesized auto-approve and pull-request-lint workflows
 * trigger on `pull_request` and keep their existing job conditions.
 *
 * @param snapshot - Synthesized project files.
 */
export const expectPullRequestWorkflowTriggers = (snapshot: Record<string, unknown>): void => {
  const autoApprove = String(snapshot['.github/workflows/auto-approve.yml']);
  const pullRequestLint = String(snapshot['.github/workflows/pull-request-lint.yml']);

  expect(autoApprove).toContain(triggerBlock(pullRequestActivityTypes));
  expect(autoApprove).not.toMatch(/^ {2}pull_request_target:/m);
  expect(autoApprove).toContain('pull-requests: write');
  expect(autoApprove).toContain(
    "contains(github.event.pull_request.labels.*.name, 'auto-approve') && (github.event.pull_request.user.login == 'gammarers-projen-upgrade-bot[bot]' || github.event.pull_request.user.login == 'yicr')",
  );
  expect(autoApprove).not.toContain('actions/checkout');

  expect(pullRequestLint).toContain(triggerBlock([...pullRequestActivityTypes, 'edited']));
  expect(pullRequestLint).toContain('merge_group: {}');
  expect(pullRequestLint).not.toMatch(/^ {2}pull_request_target:/m);
  expect(pullRequestLint).toContain(
    "(github.event_name == 'pull_request' || github.event_name == 'pull_request_target')",
  );
  expect(pullRequestLint).toContain('pull-requests: read');
  expect(pullRequestLint).not.toContain('actions/checkout');
};
