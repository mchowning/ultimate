import { expect, test, vi } from 'vitest'
import { exec } from '../../../lib/exec.ts'
import { slowGitTimeoutMs } from '../../../lib/git.ts'
import { clearCheckout, removeCheckout } from '../tree.ts'

vi.mock('../../../lib/exec.ts', () => ({ exec: vi.fn<typeof exec>() }))

// Removing a checkout with gigabytes of node_modules takes git longer than its 30 s default.
test('worktree removal gets the slow git timeout', async () => {
  const path = '/nonexistent/tree-remove-timeout/ult-1'
  vi.mocked(exec).mockResolvedValue({ stdout: `worktree ${path}`, stderr: '' })
  await removeCheckout({}, '/source', path, 'ult-1')
  await clearCheckout('/source', path)
  const removals = vi.mocked(exec).mock.calls.filter(([, args]) => args?.[1] === 'remove')
  expect(removals).toHaveLength(2)
  for (const [, , options] of removals)
    expect(options).toMatchObject({ cwd: '/source', timeout: slowGitTimeoutMs })
})
