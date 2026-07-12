import { z } from "zod";
import { gmailClient } from "../auth.js";

export const DraftEmailSchema = z.object({
  to: z.string().email("Valid recipient email address is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string()
});

export const SendEmailSchema = z.object({
  to: z.string().email("Valid recipient email address is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string()
});

function createEmailMessage(to: string, subject: string, body: string): string {
  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "Content-Type: text/html; charset=utf-8",
    "",
    body
  ];
  const email = emailLines.join("\r\n");
  return Buffer.from(email).toString('base64url');
}

export async function draftEmail(to: string, subject: string, body: string) {
  const rawMessage = createEmailMessage(to, subject, body);
  const response = await gmailClient.users.drafts.create({
    userId: 'me',
    requestBody: {
      message: {
        raw: rawMessage
      }
    }
  });
  return response.data;
}

export async function sendEmail(to: string, subject: string, body: string) {
  const rawMessage = createEmailMessage(to, subject, body);
  const response = await gmailClient.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: rawMessage
    }
  });
  return response.data;
}
