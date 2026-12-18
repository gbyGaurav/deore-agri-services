import type { InquirySubmitPayload, InquirySubmitResponse } from '../types';

export const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export type InquirySaveStage = 'attempt-1' | 'waking' | 'retrying';

export class ApiSubmitError extends Error {
  status?: number;
  retryable: boolean;

  constructor(message: string, options: { status?: number; retryable: boolean }) {
    super(message);
    this.name = 'ApiSubmitError';
    this.status = options.status;
    this.retryable = options.retryable;
  }
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status >= 500;
}

export async function submitInquiry(
  payload: InquirySubmitPayload,
  options?: { signal?: AbortSignal; keepalive?: boolean }
): Promise<InquirySubmitResponse> {
  let resp: Response;
  try {
    resp = await fetch(`${API_BASE}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: options?.signal,
      keepalive: options?.keepalive,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiSubmitError('Request timed out while waiting for the server.', {
        retryable: true,
      });
    }
    throw new ApiSubmitError('Network error while connecting to the server.', {
      retryable: true,
    });
  }

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new ApiSubmitError(data.detail || `Server responded with HTTP ${resp.status}.`, {
      status: resp.status,
      retryable: isRetryableStatus(resp.status),
    });
  }
  return data as InquirySubmitResponse;
}

export interface SubmitRetryOptions {
  timeoutMs?: number;
  maxAttempts?: number;
  retryDelayMs?: number;
  wakingNoticeMs?: number;
  onStageChange?: (stage: InquirySaveStage) => void;
  fetchImpl?: typeof submitInquiry;
}

/**
 * Submit an inquiry with cold-start-tolerant timeouts and bounded retries.
 * Reuses the exact payload (including `client_request_id`) across attempts so
 * Render/Neon wake-ups never create duplicate records.
 */
export async function submitInquiryWithRetry(
  payload: InquirySubmitPayload,
  options?: SubmitRetryOptions
): Promise<InquirySubmitResponse> {
  const timeoutMs = options?.timeoutMs ?? 35_000;
  const maxAttempts = options?.maxAttempts ?? 2;
  const retryDelayMs = options?.retryDelayMs ?? 2_000;
  const wakingNoticeMs = options?.wakingNoticeMs ?? 3_500;
  const send = options?.fetchImpl ?? submitInquiry;

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (attempt === 1) {
      options?.onStageChange?.('attempt-1');
    } else {
      options?.onStageChange?.('retrying');
    }

    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);
    const wakingId =
      attempt === 1 && wakingNoticeMs > 0
        ? globalThis.setTimeout(() => options?.onStageChange?.('waking'), wakingNoticeMs)
        : undefined;

    try {
      const result = await send(payload, { signal: controller.signal, keepalive: true });
      return result;
    } catch (err) {
      lastError = err;
      const retryable = err instanceof ApiSubmitError ? err.retryable : true;
      if (!retryable || attempt >= maxAttempts) {
        throw err;
      }
    } finally {
      globalThis.clearTimeout(timeoutId);
      if (wakingId !== undefined) globalThis.clearTimeout(wakingId);
    }

    if (retryDelayMs > 0) {
      await new Promise((resolve) => globalThis.setTimeout(resolve, retryDelayMs));
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Inquiry submission failed.');
}

export interface AssistantChatResponse {
  session_id: string;
  reply: string;
  language: string;
  sources: string[];
  ai_enabled: boolean;
  inquiry_saved: boolean;
  reference_code?: string | null;
}

export async function sendAssistantMessage(
  payload: {
    message: string;
    session_id?: string | null;
    language?: 'mr' | 'en' | 'hinglish';
  },
  options?: { signal?: AbortSignal }
): Promise<AssistantChatResponse> {
  const resp = await fetch(`${API_BASE}/api/assistant/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: options?.signal,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.detail || 'Assistant request failed.');
  }
  return data as AssistantChatResponse;
}
