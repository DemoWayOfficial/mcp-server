import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { parallel } from 'radashi';
import { getApiFetch } from '../utils/request';
import fs from 'node:fs';
import { createToolExecuter } from './base';
import { StepPrettyHTMLType } from '../schema/pretty-html-step';
import type { PrettyHTMLStepSchema } from '../schema/pretty-html-step';
import path from 'node:path';
import { ofetch } from 'ofetch';
import { parseDemoUrl } from '../utils/url';
import { CONFIG } from '../constants';

const Name = 'download_demo_step_pretty_html';

const availableUrls = CONFIG.targets.map((target) => new URL('/demo/:demoId', target.app));

const Description = `
Use this tool to download the corresponding pretty HTML files of pages from ${availableUrls.join(', ')} to local.
This tool returns the downloaded steps list data in JSON format that you can then parse and analyze, each item include follow fields:
- "index": Identify the step order in the demo flow.
- "stepId": Step unique id in demo flow.
- "status": Status of server processing the current step, values includes "NOT_STARTED", "PENDING", "SUCCESS", "ERROR".
- "file": local file absolute path of the downloaded current step pretty html file.
If neither "stepIds" nor "indexes" are present in the parameters, it means downloading all steps.
`;

const Schema = z.object({
  url: z.string().describe('demo page url'),
  stepIds: z.string().array().optional().describe('stepId list of the steps to download'),
  indexes: z.number().array().optional().describe('indexes of the steps to download'),
  type: z
    .nativeEnum(StepPrettyHTMLType)
    .describe(
      'What type of page to retrieve? The "Original" type will fetch HTML content close to the original page, with higher fidelity. The "Tailwind" type will retrieve Tailwind-optimized page content, making it easier for AI to understand and process.',
    ),
  dir: z.string().describe('Local file system directory absolute path to save the downloaded files'),
  filenameTemplate: z
    .string()
    .default('step-{i}')
    .describe(
      'The filename template for step pretty html containing "{i}", where "{i}" will be replaced with the actual step index',
    ),
});

const executer = createToolExecuter<typeof Schema.shape>(
  async ({ url, dir, indexes, stepIds, type, filenameTemplate }, extra) => {
    const { demoId } = parseDemoUrl(url);
    const $apiFetch = getApiFetch(url);
    const steps = await $apiFetch<PrettyHTMLStepSchema[]>(`/api/demo/${demoId}/step-pretty-html-list`, {
      query: {},
      signal: extra.signal,
    });

    const needDownloadAll = !indexes?.length && !stepIds?.length;

    const needDownloadSteps = steps.filter((step) => {
      return needDownloadAll || indexes?.includes(step.index) || stepIds?.includes(step.stepId);
    });

    await fs.promises.mkdir(dir, { recursive: true });
    const result = await parallel({ limit: 5, signal: extra.signal }, needDownloadSteps, async (step) => {
      let file = '';
      const url = type === StepPrettyHTMLType.Tailwind ? step.tailwindUrl : step.url;

      if (url) {
        const saveFile = path.join(dir, `${filenameTemplate.replace('{i}', step.index.toString())}.html`);
        const html = await ofetch<string>(url);
        await fs.promises.writeFile(saveFile, html, 'utf-8');
        file = saveFile;
      }

      return {
        index: step.index,
        stepId: step.stepId,
        status: step.status,
        url,
        file,
      };
    });

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  },
);

export function registerDownloadDemoStepPrettyHTMLTool(server: McpServer) {
  server.tool(Name, Description, Schema.shape, executer);
}
