import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerSearchDemoStep } from './tools/search-demo-step';
import { registerDownloadDemoStepPrettyHTMLTool } from './tools/download-demo-step-pretty-html';
import { VERSION } from './constants';
import { registerCapturePagePrompt } from './tools/capture-page-prompt';
import { registerImportPagePrompt } from './tools/import-page-prompt';
import { registerQueryUIMap } from './tools/query-uimap';
import { registerFindUIMapPath } from './tools/find-uimap-path';
import { registerReportUIMapFeedback } from './tools/report-uimap-feedback';

async function main() {
  const server = new McpServer({
    name: 'DemoWayMCPServer',
    version: VERSION,
  });

  registerSearchDemoStep(server);
  registerDownloadDemoStepPrettyHTMLTool(server);
  registerCapturePagePrompt(server);
  registerImportPagePrompt(server);
  
  // UIMap tools
  registerQueryUIMap(server);
  registerFindUIMapPath(server);
  registerReportUIMapFeedback(server);

  await server.connect(new StdioServerTransport());
}

main();
