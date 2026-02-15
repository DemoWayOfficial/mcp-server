import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getApiFetch } from '../utils/request';
import { createToolExecuter } from './base';

const Name = 'report_uimap_feedback';

const Description = `
Report feedback about UIMap path execution results.
This helps improve UIMap quality by tracking which paths work and which don't.

Use this tool after executing a path to:
- Report successful execution (improves map score)
- Report failed execution with details (helps identify issues)

The feedback will be used to:
1. Calculate UIMap scores
2. Rank maps by reliability
3. Identify outdated or broken paths
`;

const Schema = z.object({
  uiMapId: z.string().describe('The UIMap ID that was used'),
  task: z.string().describe('The task that was attempted'),
  success: z.boolean().describe('Whether the execution was successful'),
  failedAtStep: z.number().optional().describe('If failed, which step number failed (1-based)'),
  failReason: z.string().optional().describe('If failed, description of what went wrong'),
  domain: z.string().describe('The domain for API endpoint'),
});

const executer = createToolExecuter<typeof Schema.shape>(async ({ uiMapId, task, success, failedAtStep, failReason, domain }, extra) => {
  const $apiFetch = getApiFetch(`https://${domain}`);
  const result = await $apiFetch('/api/uimap/feedback', {
    method: 'POST',
    body: {
      uiMapId,
      task,
      success,
      failedAtStep,
      failReason,
    },
    signal: extra.signal,
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ success: true, message: 'Feedback recorded' }, null, 2),
      },
    ],
  };
});

export function registerReportUIMapFeedback(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
