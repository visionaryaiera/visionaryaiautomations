// Central feature flags for the Universal Demo & Trial system.
// Public demos run 100% in the browser: no AI APIs, no WhatsApp sends, no telephony, no DB writes.
// Anything billable is decided server-side (bot `costGate`, Phase 6); these flags only describe the
// frontend and can never enable paid work on their own.
export const DEMO_FLAGS = {
  TRIAL_PAID_APIS_ENABLED: false,
  PUBLIC_DEMO_EXTERNAL_PAID_API_CALLS: 0,
  LIVE_DEMO_ADMIN_APPROVAL_REQUIRED: true,
  PAID_TELEPHONY_ENABLED: false,
  PAID_AI_GENERATION_ENABLED: false,
  PAID_TEMPLATE_MESSAGES_ENABLED: false,
  PAID_MEDIA_GENERATION_ENABLED: false,
} as const;

export const SITE_URL = "https://www.visionaryaiautomations.com";
