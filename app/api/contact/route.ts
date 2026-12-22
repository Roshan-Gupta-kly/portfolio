import { NextRequest, NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  let body: ContactPayload;

  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const subject = (body.subject ?? "").trim();
  const message = (body.message ?? "").trim();

  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (at least 2 characters)." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (!subject || subject.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please include a subject." },
      { status: 400 }
    );
  }
  if (!message || message.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please enter a message (at least 10 characters)." },
      { status: 400 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL || "roshanguptakly@gmail.com";
  const fromEmail = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";

  if (!resendApiKey) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "Email delivery is not configured yet on this deployment. Add RESEND_API_KEY (and optional CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL) in your environment variables, or reach out directly at roshanguptakly@gmail.com.",
      },
      { status: 503 }
    );
  }

  try {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject} — ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
      }),
    });

    if (!resendRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          configured: true,
          error:
            "The email service rejected the request. Please verify your RESEND_API_KEY and sender domain, or email roshanguptakly@gmail.com directly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      configured: true,
      message: "Message sent successfully. Thank you for reaching out!",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        error:
          "A network error occurred while sending your message. Please try again or email roshanguptakly@gmail.com directly.",
      },
      { status: 500 }
    );
  }
}
