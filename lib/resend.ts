import "server-only";

import { Resend } from "resend";

export function getResendSender() {
  const email = process.env.RESEND_FROM_EMAIL?.trim();

  if (!email) {
    throw new Error("Missing RESEND_FROM_EMAIL.");
  }

  return `Pablo CF <${email}>`;
}

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY.");
  }

  return new Resend(apiKey);
}
