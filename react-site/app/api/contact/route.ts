import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send-email";
import { verifyTurnstileToken } from "@/lib/turnstile";

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  location?: unknown;
  message?: unknown;
  company?: unknown;
  recaptchaToken?: unknown;
};

function text(value: unknown, maxLength = 200) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (text(payload.company)) {
    return NextResponse.json({ ok: true });
  }

  const captcha = await verifyTurnstileToken(payload.recaptchaToken, request);
  if (!captcha.ok) {
    return NextResponse.json({ error: captcha.error || "Please complete the spam protection check." }, { status: 403 });
  }

  const name = text(payload.name);
  const email = text(payload.email);
  const phone = text(payload.phone);
  const location = text(payload.location);
  const message = text(payload.message, 5000);

  if (!name || !email.includes("@") || !phone || !location || message.length < 10) {
    return NextResponse.json({ error: "Please complete every required field with valid contact information." }, { status: 422 });
  }

  const emailBody = {
    to: process.env.CONTACT_EMAIL_TO || "information@nky.vet",
    from: process.env.CONTACT_EMAIL_FROM || "Veterinary Medical Centers <information@nky.vet>",
    replyTo: email,
    subject: `Website inquiry from ${name}`,
    text: [`Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`, `Location: ${location}`, "", message].join("\n")
  };

  try {
    await sendEmail(emailBody);
  } catch {
    return NextResponse.json({ error: "Your message could not be sent right now. Please call either clinic." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
