import { NextRequest, NextResponse } from "next/server";
import { mailchimpApiBase } from "@/lib/mailchimp";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { firstName, lastName, email, company, message, intent, hp, elapsedMs } = body;

  // Anti-spam layer 1: honeypot. `hp` is a hidden field no human ever sees.
  // Bots that auto-fill every input trip it. We return a fake success so the
  // bot thinks it worked and never fires the Slack/email/Mailchimp pipeline.
  if (typeof hp === "string" && hp.trim() !== "") {
    return NextResponse.json({ success: true, results: {} });
  }

  // Anti-spam layer 2: submit-timing. A real person cannot read the form,
  // fill it out, and submit in under ~3 seconds. Scripts do it instantly.
  if (typeof elapsedMs === "number" && elapsedMs >= 0 && elapsedMs < 3000) {
    return NextResponse.json({ success: true, results: {} });
  }

  if (!email || !firstName) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const name = [firstName, lastName].filter(Boolean).join(" ");

  // Campaign tags from an email landing page, e.g. "testimonials-exec". Only
  // the four known keys, and only plain tag characters, are kept.
  const campaign = ["utm_source", "utm_medium", "utm_campaign", "utm_content"]
    .map((k) => {
      const v = body.utm?.[k];
      return typeof v === "string" && /^[\w.\-+ ]{1,100}$/.test(v.trim()) ? `${k.slice(4)}: ${v.trim()}` : null;
    })
    .filter(Boolean)
    .join(", ");
  const results: Record<string, string> = {};

  // 1. Slack notification
  const slackUrl = process.env.SLACK_WEBHOOK_URL;
  if (slackUrl) {
    try {
      const res = await fetch(slackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blocks: [
            {
              type: "header",
              text: { type: "plain_text", text: "New contact form submission" },
            },
            {
              type: "section",
              fields: [
                { type: "mrkdwn", text: `*Name:*\n${name}` },
                { type: "mrkdwn", text: `*Email:*\n${email}` },
                { type: "mrkdwn", text: `*Company:*\n${company || "Not provided"}` },
                { type: "mrkdwn", text: `*Intent:*\n${intent || "Not specified"}` },
              ],
            },
            ...(campaign
              ? [
                  {
                    type: "context",
                    elements: [{ type: "mrkdwn", text: `*Campaign:* ${campaign}` }],
                  },
                ]
              : []),
            ...(message
              ? [
                  {
                    type: "section",
                    text: { type: "mrkdwn", text: `*Message:*\n${message}` },
                  },
                ]
              : []),
          ],
        }),
      });
      results.slack = res.ok ? "ok" : "failed";
    } catch {
      results.slack = "error";
    }
  }

  // 2. Email notification via Resend
  const resendKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFICATION_EMAIL;
  if (resendKey && notifyEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: "DIG Website <notifications@daviesimaging.com>",
          to: notifyEmail,
          subject: `New contact: ${name}, ${intent || "General inquiry"}`,
          html: `
            <h2 style="font-family:sans-serif">New Contact Form Submission</h2>
            <table style="font-family:sans-serif;border-collapse:collapse;width:100%">
              <tr><td style="padding:8px 0;font-weight:bold">Name</td><td>${name}</td></tr>
              <tr><td style="padding:8px 0;font-weight:bold">Email</td><td><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:8px 0;font-weight:bold">Company</td><td>${company || "Not provided"}</td></tr>
              <tr><td style="padding:8px 0;font-weight:bold">Intent</td><td>${intent || "Not specified"}</td></tr>
              ${campaign ? `<tr><td style="padding:8px 0;font-weight:bold">Campaign</td><td>${campaign}</td></tr>` : ""}
              <tr><td style="padding:8px 0;font-weight:bold;vertical-align:top">Message</td><td>${message?.replace(/\n/g, "<br>") || "Not provided"}</td></tr>
            </table>
          `,
        }),
      });
      results.email = res.ok ? "ok" : "failed";
    } catch {
      results.email = "error";
    }
  } else {
    results.email = "skipped (no RESEND_API_KEY)";
  }

  // 3. Mailchimp subscribe
  const mcKey = process.env.MAILCHIMP_API_KEY;
  const mcList = process.env.MAILCHIMP_LIST_ID;
  const mcServer = process.env.MAILCHIMP_SERVER;
  // Job applicants post through this route too. They are not builder leads,
  // so they are never added to the marketing audience.
  const isCareerApplication = typeof intent === "string" && intent.startsWith("Career Application");
  const mcBase = mcKey ? mailchimpApiBase(mcKey, mcServer) : null;
  if (mcKey && mcList && mcBase && !isCareerApplication) {
    try {
      const res = await fetch(
        `${mcBase}/lists/${mcList.trim()}/members`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${Buffer.from(`anystring:${mcKey.trim()}`).toString("base64")}`,
          },
          body: JSON.stringify({
            email_address: email,
            status: "subscribed",
            merge_fields: {
              FNAME: firstName,
              LNAME: lastName || "",
              COMPANY: company || "",
            },
            tags: [intent || "contact-form"],
          }),
        }
      );
      // 400 with "Member Exists" is still a success
      results.mailchimp = res.ok || res.status === 400 ? "ok" : "failed";
    } catch {
      results.mailchimp = "error";
    }
  }

  // A lead only counts as received if a human will actually see it. Slack and
  // the notification email are the two channels the team reads; Mailchimp alone
  // does not notify anyone. If neither landed, tell the visitor so they can
  // email us instead of waiting on a reply that will never come.
  const delivered = results.slack === "ok" || results.email === "ok";
  if (!delivered) {
    console.error("[contact] no notification channel delivered", results);
    return NextResponse.json(
      { error: "Delivery failed", results },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, results });
}
