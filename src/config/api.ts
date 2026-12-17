import type { InquirySubmitPayload, InquirySubmitResponse } from '../types';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function submitInquiry(
  payload: InquirySubmitPayload,
  options?: { signal?: AbortSignal; keepalive?: boolean }
): Promise<InquirySubmitResponse> {
  const resp = await fetch(`${API_BASE}/api/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: options?.signal,
    keepalive: options?.keepalive,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.detail || 'Could not submit inquiry.');
  }
  return data as InquirySubmitResponse;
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
