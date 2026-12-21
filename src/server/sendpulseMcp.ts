import dotenv from 'dotenv';

dotenv.config();

export const DEFAULT_SENDPULSE_MCP_URL = 'https://mcp.sendpulse.com/mcp';
export const SENDPULSE_MCP_PROTOCOL_VERSION = '2025-03-26';

const PLACEHOLDER_CREDENTIAL_PATTERN =
  /^(YOUR_CLIENT_ID|YOUR_CLIENT_SECRET|SENDPULSE_CLIENT_ID|SENDPULSE_CLIENT_SECRET|PLACEHOLDER|CHANGEME|MY_CLIENT_ID|MY_CLIENT_SECRET)$/i;
const SAFE_TOOL_NAME_PATTERN = /^[a-zA-Z0-9_.:-]{1,128}$/;

export const SENDPULSE_DISCOVERY_TOOLS = [
  'user_info_show',
  'chatbots_bots_list',
  'email_addressbooks_list',
  'a360_automations_list',
  'crm_pipelines_list',
  'smtp_emails_total',
  'sms_campaigns_list',
  'viber_campaigns_list',
  'webpush_websites_list',
  'popups_projects_list',
  'edu_schools_list',
] as const;

const EXPLICIT_CONFIRM_TOOLS = new Set([
  'execute_prepared_action',
  'confirm_send',
  'edu_students_create',
  'smtp_unsubscribes_resubscribe',
  'email_addressbooks_emails_unsubscribe',
  'email_blacklist_emails_add',
  'sms_blacklist_add',
  'viber_blacklist_add',
  'webpush_subscriptions_state_set',
  'smtp_unsubscribes_create',
  'edu_courses_students_mark_paid',
  'verifier_list_verify',
  'verifier_email_verify',
  'email_campaigns_update',
  'popups_state_set',
  'sms_campaigns_cancel',
]);

export type SendPulseMcpErrorCode =
  | 'CONFIG_ERROR'
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'CONFIRMATION_REQUIRED'
  | 'NETWORK_ERROR'
  | 'MCP_ERROR';

export class SendPulseMcpError extends Error {
  public readonly status: number;
  public readonly code: SendPulseMcpErrorCode;
  public readonly details?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      code: SendPulseMcpErrorCode;
      details?: unknown;
    }
  ) {
    super(message);
    this.name = 'SendPulseMcpError';
    this.status = options.status ?? 0;
    this.code = options.code;
    this.details = options.details;
  }
}

export interface SendPulseMcpConfig {
  url: string;
  clientId: string;
  clientSecret: string;
}

export interface SendPulseMcpTool {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
}

export interface SendPulseMcpJsonRpcResult {
  content?: Array<{ type?: string; text?: string; [key: string]: unknown }>;
  structuredContent?: unknown;
  isError?: boolean;
  [key: string]: unknown;
}

export interface SendPulseMcpVerifySummary {
  connected: true;
  url: string;
  protocolVersion: string;
  serverInfo?: Record<string, unknown>;
  toolCount: number;
  toolNames: string[];
  account: {
    userInfo?: unknown;
    resources: Record<string, { ok: boolean; data?: unknown; error?: string }>;
  };
}

function isPlaceholder(value: string): boolean {
  return !value || PLACEHOLDER_CREDENTIAL_PATTERN.test(value);
}

function normalizeMcpUrl(rawUrl: string | undefined): string {
  const candidate = (rawUrl || '').trim() || DEFAULT_SENDPULSE_MCP_URL;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new SendPulseMcpError(
      'SENDPULSE_MCP_URL must be a valid https:// URL.',
      { code: 'CONFIG_ERROR', status: 500 }
    );
  }

  const isLocalHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
    throw new SendPulseMcpError(
      'SENDPULSE_MCP_URL must use the https:// protocol.',
      { code: 'CONFIG_ERROR', status: 500 }
    );
  }

  return `${parsed.origin}${parsed.pathname}${parsed.search}`;
}

export function isSendPulseMcpConfigured(): boolean {
  const clientId = (process.env.SENDPULSE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.SENDPULSE_CLIENT_SECRET || '').trim();
  return !isPlaceholder(clientId) && !isPlaceholder(clientSecret);
}

export function getSendPulseMcpConfig(): SendPulseMcpConfig {
  const clientId = (process.env.SENDPULSE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.SENDPULSE_CLIENT_SECRET || '').trim();

  if (isPlaceholder(clientId) || isPlaceholder(clientSecret)) {
    throw new SendPulseMcpError(
      'Missing SENDPULSE_CLIENT_ID or SENDPULSE_CLIENT_SECRET environment variables. Generate client credentials at https://login.sendpulse.com/settings/#api for headless MCP access.',
      { code: 'CONFIG_ERROR', status: 503 }
    );
  }

  return {
    url: normalizeMcpUrl(process.env.SENDPULSE_MCP_URL),
    clientId,
    clientSecret,
  };
}

export function getSendPulseMcpPublicStatus(): {
  configured: boolean;
  url: string;
} {
  let url = DEFAULT_SENDPULSE_MCP_URL;
  try {
    url = normalizeMcpUrl(process.env.SENDPULSE_MCP_URL);
  } catch {
    url = DEFAULT_SENDPULSE_MCP_URL;
  }
  return {
    configured: isSendPulseMcpConfigured(),
    url,
  };
}

export function requiresMcpConfirmation(
  toolName: string,
  args: Record<string, unknown> = {}
): boolean {
  const normalized = toolName.trim();
  if (!normalized) return false;

  if (normalized === 'call_tool') {
    const innerName = typeof args.name === 'string' ? args.name.trim() : '';
    const innerArgs =
      args.arguments && typeof args.arguments === 'object' && !Array.isArray(args.arguments)
        ? (args.arguments as Record<string, unknown>)
        : {};
    return innerName ? requiresMcpConfirmation(innerName, innerArgs) : true;
  }

  if (EXPLICIT_CONFIRM_TOOLS.has(normalized)) return true;
  if (normalized.endsWith('_delete')) return true;
  if (
    normalized === 'email_addressbooks_emails_create' &&
    String(args.confirmation || '').toLowerCase() === 'force'
  ) {
    return true;
  }

  return false;
}

function formatGmtTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(
    date.getUTCHours()
  )}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

function parseSseMessages(rawText: string): Array<Record<string, unknown>> {
  const messages: Array<Record<string, unknown>> = [];
  const lines = rawText.split(/\r?\n/);
  let dataBuffer: string[] = [];

  const flush = () => {
    if (dataBuffer.length === 0) return;
    const payload = dataBuffer.join('\n').trim();
    dataBuffer = [];
    if (!payload || payload === '[DONE]') return;
    try {
      const parsed = JSON.parse(payload);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        messages.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Ignore non-JSON keep-alive SSE payloads
    }
  };

  for (const line of lines) {
    if (!line.trim()) {
      flush();
      continue;
    }
    if (line.startsWith('data:')) {
      dataBuffer.push(line.slice(5).trimStart());
    }
  }
  flush();

  return messages;
}

function extractRpcErrorMessage(payload: Record<string, unknown>, fallback: string): string {
  const rpcErr = payload.error;
  if (typeof rpcErr === 'string' && rpcErr.trim()) return rpcErr.trim();
  if (rpcErr && typeof rpcErr === 'object' && typeof (rpcErr as { message?: unknown }).message === 'string') {
    return String((rpcErr as { message: string }).message).trim();
  }
  if (typeof payload.message === 'string' && payload.message.trim()) return payload.message.trim();
  return fallback;
}

export class SendPulseMcpClient {
  private readonly config: SendPulseMcpConfig;
  private sessionId?: string;
  private requestCounter = 0;
  private protocolVersion = SENDPULSE_MCP_PROTOCOL_VERSION;
  private serverInfo?: Record<string, unknown>;
  private initialized = false;

  constructor(config?: SendPulseMcpConfig) {
    this.config = config ?? getSendPulseMcpConfig();
  }

  private async postJsonRpc(
    body: Record<string, unknown>,
    options?: { expectResponse?: boolean }
  ): Promise<Record<string, unknown> | null> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'X-Client-ID': this.config.clientId,
      'X-Client-Secret': this.config.clientSecret,
    };
    if (this.sessionId) {
      headers['Mcp-Session-Id'] = this.sessionId;
    }
    if (this.initialized) {
      headers['Mcp-Protocol-Version'] = this.protocolVersion;
    }

    let res: Response;
    try {
      res = await fetch(this.config.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new SendPulseMcpError(`SendPulse MCP network request failed: ${message}`, {
        code: 'NETWORK_ERROR',
        status: 502,
      });
    }

    const nextSessionId = res.headers.get('mcp-session-id');
    if (nextSessionId && nextSessionId.trim()) {
      this.sessionId = nextSessionId.trim();
    }

    const rawText = await res.text().catch(() => '');
    const contentType = (res.headers.get('content-type') || '').toLowerCase();

    if (!res.ok) {
      let parsedError: Record<string, unknown> | null = null;
      try {
        const maybe = JSON.parse(rawText);
        if (maybe && typeof maybe === 'object' && !Array.isArray(maybe)) {
          parsedError = maybe as Record<string, unknown>;
        }
      } catch {
        parsedError = null;
      }
      const message = parsedError
        ? extractRpcErrorMessage(parsedError, res.statusText || 'Request failed')
        : rawText.trim() || res.statusText || 'Request failed';

      if (res.status === 401 || res.status === 403) {
        throw new SendPulseMcpError(
          `SendPulse MCP authentication failed (HTTP ${res.status}): ${message}. Verify SENDPULSE_CLIENT_ID and SENDPULSE_CLIENT_SECRET.`,
          { code: 'AUTH_ERROR', status: res.status }
        );
      }

      throw new SendPulseMcpError(
        `SendPulse MCP request failed (HTTP ${res.status}): ${message}`,
        { code: 'MCP_ERROR', status: res.status, details: parsedError ?? rawText }
      );
    }

    if (options?.expectResponse === false || res.status === 202 || res.status === 204 || !rawText.trim()) {
      return null;
    }

    const expectedId = body.id;
    let payload: Record<string, unknown> | null = null;

    if (contentType.includes('text/event-stream')) {
      const messages = parseSseMessages(rawText);
      payload =
        messages.find((msg) => msg.id === expectedId) ||
        messages.find((msg) => 'result' in msg || 'error' in msg) ||
        null;
    } else {
      try {
        const parsed = JSON.parse(rawText);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          payload = parsed as Record<string, unknown>;
        }
      } catch {
        throw new SendPulseMcpError(
          'SendPulse MCP returned an unexpected non-JSON response.',
          { code: 'MCP_ERROR', status: 502 }
        );
      }
    }

    if (!payload) {
      throw new SendPulseMcpError(
        'SendPulse MCP returned an empty or unrecognized response payload.',
        { code: 'MCP_ERROR', status: 502 }
      );
    }

    if (payload.error) {
      throw new SendPulseMcpError(
        `SendPulse MCP error: ${extractRpcErrorMessage(payload, 'JSON-RPC error')}`,
        { code: 'MCP_ERROR', status: 400, details: payload.error }
      );
    }

    return payload;
  }

  public async initialize(): Promise<{
    protocolVersion: string;
    serverInfo?: Record<string, unknown>;
    capabilities?: Record<string, unknown>;
  }> {
    if (this.initialized) {
      return {
        protocolVersion: this.protocolVersion,
        serverInfo: this.serverInfo,
      };
    }

    const id = ++this.requestCounter;
    const response = await this.postJsonRpc({
      jsonrpc: '2.0',
      id,
      method: 'initialize',
      params: {
        protocolVersion: SENDPULSE_MCP_PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: {
          name: 'mrs-portfolio-backend',
          version: '1.0.0',
        },
      },
    });

    const result =
      response?.result && typeof response.result === 'object'
        ? (response.result as Record<string, unknown>)
        : {};

    if (typeof result.protocolVersion === 'string' && result.protocolVersion.trim()) {
      this.protocolVersion = result.protocolVersion.trim();
    }
    if (result.serverInfo && typeof result.serverInfo === 'object') {
      this.serverInfo = result.serverInfo as Record<string, unknown>;
    }
    this.initialized = true;

    // Best-effort initialized notification per MCP Streamable HTTP spec
    await this.postJsonRpc(
      {
        jsonrpc: '2.0',
        method: 'notifications/initialized',
      },
      { expectResponse: false }
    ).catch(() => null);

    return {
      protocolVersion: this.protocolVersion,
      serverInfo: this.serverInfo,
      capabilities:
        result.capabilities && typeof result.capabilities === 'object'
          ? (result.capabilities as Record<string, unknown>)
          : undefined,
    };
  }

  public async listTools(): Promise<SendPulseMcpTool[]> {
    await this.initialize();
    const id = ++this.requestCounter;
    const response = await this.postJsonRpc({
      jsonrpc: '2.0',
      id,
      method: 'tools/list',
      params: {},
    });

    const result =
      response?.result && typeof response.result === 'object'
        ? (response.result as { tools?: unknown })
        : {};

    if (!Array.isArray(result.tools)) return [];
    return result.tools
      .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
      .map((t) => ({
        name: typeof t.name === 'string' ? t.name : '',
        description: typeof t.description === 'string' ? t.description : undefined,
        inputSchema:
          t.inputSchema && typeof t.inputSchema === 'object'
            ? (t.inputSchema as Record<string, unknown>)
            : undefined,
      }))
      .filter((t) => Boolean(t.name));
  }

  public async callTool(
    name: string,
    args: Record<string, unknown> = {},
    options?: { confirmed?: boolean; viaMetaTool?: boolean }
  ): Promise<SendPulseMcpJsonRpcResult> {
    const cleanName = name.trim();
    if (!SAFE_TOOL_NAME_PATTERN.test(cleanName)) {
      throw new SendPulseMcpError(`Invalid MCP tool name: "${name}".`, {
        code: 'VALIDATION_ERROR',
        status: 400,
      });
    }

    if (requiresMcpConfirmation(cleanName, args) && options?.confirmed !== true) {
      throw new SendPulseMcpError(
        `Safety confirmation required before executing "${cleanName}". Preview the action with the user and retry with confirm: true.`,
        { code: 'CONFIRMATION_REQUIRED', status: 409 }
      );
    }

    await this.initialize();
    const id = ++this.requestCounter;
    const requestName = options?.viaMetaTool ? 'call_tool' : cleanName;
    const requestArgs = options?.viaMetaTool ? { name: cleanName, arguments: args } : args;

    const response = await this.postJsonRpc({
      jsonrpc: '2.0',
      id,
      method: 'tools/call',
      params: {
        name: requestName,
        arguments: requestArgs,
      },
    });

    const result =
      response?.result && typeof response.result === 'object'
        ? (response.result as SendPulseMcpJsonRpcResult)
        : {};

    return result;
  }

  public async close(): Promise<void> {
    if (!this.sessionId) return;
    await fetch(this.config.url, {
      method: 'DELETE',
      headers: {
        'X-Client-ID': this.config.clientId,
        'X-Client-Secret': this.config.clientSecret,
        'Mcp-Session-Id': this.sessionId,
      },
      signal: AbortSignal.timeout(5000),
    }).catch(() => undefined);
    this.sessionId = undefined;
    this.initialized = false;
  }
}

function unwrapMcpToolResult(result: SendPulseMcpJsonRpcResult): unknown {
  if (result.structuredContent !== undefined) return result.structuredContent;
  const firstText = result.content?.find((c) => typeof c.text === 'string')?.text;
  if (typeof firstText === 'string') {
    try {
      return JSON.parse(firstText);
    } catch {
      return firstText;
    }
  }
  return result;
}

export async function listSendPulseMcpTools(): Promise<SendPulseMcpTool[]> {
  const client = new SendPulseMcpClient();
  try {
    return await client.listTools();
  } finally {
    await client.close();
  }
}

export async function callSendPulseMcpTool(
  name: string,
  args: Record<string, unknown> = {},
  options?: { confirmed?: boolean }
): Promise<SendPulseMcpJsonRpcResult> {
  const client = new SendPulseMcpClient();
  try {
    return await client.callTool(name, args, options);
  } finally {
    await client.close();
  }
}

export async function verifySendPulseMcp(): Promise<SendPulseMcpVerifySummary> {
  const client = new SendPulseMcpClient();
  const config = getSendPulseMcpConfig();

  try {
    const init = await client.initialize();
    const tools = await client.listTools();
    const toolNameSet = new Set(tools.map((t) => t.name));
    const hasMetaCallTool = toolNameSet.has('call_tool');

    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const resources: Record<string, { ok: boolean; data?: unknown; error?: string }> = {};
    let userInfo: unknown;

    for (const toolName of SENDPULSE_DISCOVERY_TOOLS) {
      const args: Record<string, unknown> =
        toolName === 'sms_campaigns_list'
          ? {
              dateFrom: formatGmtTimestamp(ninetyDaysAgo),
              dateTo: formatGmtTimestamp(now),
            }
          : {};

      const isDirect = toolNameSet.has(toolName);
      if (!isDirect && !hasMetaCallTool) {
        resources[toolName] = { ok: false, error: 'Tool not exposed by server.' };
        continue;
      }

      try {
        const result = await client.callTool(toolName, args, {
          viaMetaTool: !isDirect && hasMetaCallTool,
        });
        if (result.isError) {
          resources[toolName] = {
            ok: false,
            error: String(unwrapMcpToolResult(result)),
          };
        } else {
          const data = unwrapMcpToolResult(result);
          resources[toolName] = { ok: true, data };
          if (toolName === 'user_info_show') {
            userInfo = data;
          }
        }
      } catch (err: unknown) {
        resources[toolName] = {
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        };
      }
    }

    return {
      connected: true,
      url: config.url,
      protocolVersion: init.protocolVersion,
      serverInfo: init.serverInfo,
      toolCount: tools.length,
      toolNames: tools.map((t) => t.name),
      account: {
        userInfo,
        resources,
      },
    };
  } finally {
    await client.close();
  }
}
