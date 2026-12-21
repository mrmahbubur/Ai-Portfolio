import 'dotenv/config';
import {
  callSendPulseMcpTool,
  getSendPulseMcpConfig,
  listSendPulseMcpTools,
  SendPulseMcpError,
  verifySendPulseMcp,
} from '../src/server/sendpulseMcp.ts';

function readArgValue(args: string[], flag: string): string | undefined {
  const eqPrefix = `${flag}=`;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith(eqPrefix)) {
      return arg.slice(eqPrefix.length).trim();
    }
    if (arg === flag && args[i + 1] && !args[i + 1].startsWith('--')) {
      return args[i + 1].trim();
    }
  }
  return undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const toolsOnly = args.includes('--tools');
  const callToolName = readArgValue(args, '--call');
  const rawJsonArgs = readArgValue(args, '--args');
  const confirmed = args.includes('--confirm');

  const config = getSendPulseMcpConfig();
  console.log(`[SendPulse MCP] Endpoint: ${config.url}`);

  if (toolsOnly) {
    const tools = await listSendPulseMcpTools();
    console.log(`[SendPulse MCP] Tools (${tools.length}):`);
    for (const tool of tools) {
      console.log(`  - ${tool.name}${tool.description ? ` — ${tool.description}` : ''}`);
    }
    return;
  }

  if (callToolName) {
    let parsedArgs: Record<string, unknown> = {};
    if (rawJsonArgs) {
      const maybe = JSON.parse(rawJsonArgs);
      if (!maybe || typeof maybe !== 'object' || Array.isArray(maybe)) {
        throw new Error('--args must be a JSON object.');
      }
      parsedArgs = maybe as Record<string, unknown>;
    }
    const result = await callSendPulseMcpTool(callToolName, parsedArgs, { confirmed });
    console.log(`[SendPulse MCP] Result for ${callToolName}:`, JSON.stringify(result, null, 2));
    return;
  }

  console.log('[SendPulse MCP] Running handshake, tool listing, and read-only account verification...');
  const summary = await verifySendPulseMcp();
  console.log(
    `[SendPulse MCP] Connected (protocol ${summary.protocolVersion}). Tools exposed: ${summary.toolCount}.`
  );
  console.log('[SendPulse MCP] Account info:', JSON.stringify(summary.account.userInfo ?? null, null, 2));
  const summaryStatus = Object.entries(summary.account.resources).map(
    ([name, state]) => `  - ${name}: ${state.ok ? 'OK' : `skipped/error (${state.error || 'unknown'})`}`
  );
  console.log(`[SendPulse MCP] Discovery checks:\n${summaryStatus.join('\n')}`);
}

main().catch((err: unknown) => {
  if (err instanceof SendPulseMcpError) {
    console.error(`[SendPulse MCP Error] [${err.code}] (HTTP ${err.status}): ${err.message}`);
    process.exit(1);
  }
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[SendPulse MCP Error] ${message}`);
  process.exit(1);
});
