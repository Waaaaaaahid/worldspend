export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

export async function sendTransactionalEmail(
  input: SendEmailInput
): Promise<{ sent: boolean; mode: "resend" | "unconfigured" }> {
  const apiKey = process.env.EMAIL_API_KEY;
  const from = process.env.EMAIL_FROM || "WORLD SPEND <noreply@worldspend.global>";

  if (!apiKey) {
    console.info(`[EMAIL:UNCONFIGURED] To: ${input.to} | Subject: ${input.subject}`);
    return { sent: false, mode: "unconfigured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
      }),
    });
    return { sent: res.ok, mode: "resend" };
  } catch (err) {
    console.error("[EMAIL:ERROR]", err);
    return { sent: false, mode: "resend" };
  }
}
