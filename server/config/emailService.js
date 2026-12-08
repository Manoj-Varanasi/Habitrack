const SENDER_NAME = "HabitTracker";

const getAppUrl = () =>
  process.env.APP_URL || "https://habitrack-frontend.onrender.com";

const buildEmailHtml = ({ bodyHtml, ctaText }) => `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #E0B17D; padding: 24px; color: #2A1A0F;">
    <div style="max-width: 500px; margin: 0 auto; background-color: #F6EFE5; border-radius: 16px; border: 1px solid #CDB494; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
      <h1 style="color: #7F2F07; margin-top: 0; font-size: 24px; font-style: italic;">HabitTracker</h1>
      ${bodyHtml}
      <div style="text-align: center; margin-top: 24px;">
        <a href="${getAppUrl()}" style="background-color: #AB5419; color: #FFFFFF; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">
          ${ctaText}
        </a>
      </div>
    </div>
  </div>
`;

/**
 * Sends a transactional email using Brevo's v3 REST API and returns structured status.
 */
const sendBrevoEmail = async ({ toEmail, toName, subject, htmlContent }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.SENDER_EMAIL;

  if (!apiKey) {
    const error = "BREVO_API_KEY is not configured on the server.";
    console.warn(`⚠️ ${error}`);
    return { ok: false, error };
  }

  if (!senderEmail) {
    const error = "SENDER_EMAIL is not configured on the server.";
    console.warn(`⚠️ ${error}`);
    return { ok: false, error };
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: SENDER_NAME, email: senderEmail },
        to: [{ email: toEmail, name: toName || toEmail }],
        subject,
        htmlContent,
      }),
    });

    const rawText = await response.text();
    let parsed = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      const reason = parsed?.message || rawText || `HTTP ${response.status}`;
      const error = `Brevo API Error (${response.status}): ${reason}`;
      console.error(error);
      return { ok: false, error };
    }

    console.log(
      `✓ Email sent successfully to ${toEmail} (messageId: ${parsed?.messageId || "n/a"})`
    );
    return { ok: true, messageId: parsed?.messageId || null };
  } catch (error) {
    const msg = `Network error calling Brevo: ${error.message}`;
    console.error(msg);
    return { ok: false, error: msg };
  }
};

/**
 * 1. Dual Habit Invitation Email
 */
const sendDualHabitInviteEmail = async (toEmail, toName, fromName, habitName) => {
  const subject = `⚔️ ${fromName} invited you to a Dual Habit on HabitTracker!`;
  const htmlContent = buildEmailHtml({
    bodyHtml: `
      <p style="font-size: 15px; line-height: 1.5;">Greetings <strong>${toName}</strong>,</p>
      <p style="font-size: 15px; line-height: 1.5;">
        Your friend <strong>${fromName}</strong> has invited you to form a <strong>Dual Streak</strong> for the habit:
      </p>
      <div style="background-color: #251712; color: #F6EFE5; padding: 16px; border-radius: 10px; text-align: center; font-size: 18px; font-weight: bold; margin: 20px 0;">
        ⚔️ ${habitName}
      </div>
      <p style="font-size: 13px; color: #6B5B47; font-style: italic;">
        Dual streaks stay alive only when both partners complete the habit daily!
      </p>
    `,
    ctaText: "Open App & Accept",
  });
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

/**
 * 2. Daily Streak Saver Nudge Email
 */
const sendStreakNudgeEmail = async (toEmail, toName, fromName, habitName, streakCount) => {
  const subject = `🔥 Don't break the streak! ${fromName} completed "${habitName}"`;
  const htmlContent = buildEmailHtml({
    bodyHtml: `
      <p style="font-size: 15px; line-height: 1.5;">Hey <strong>${toName}</strong>,</p>
      <p style="font-size: 15px; line-height: 1.5;">
        <strong>${fromName}</strong> just checked off today's pursuit for <strong>${habitName}</strong>!
      </p>
      <div style="background-color: #C98928; color: #251712; padding: 12px; border-radius: 10px; text-align: center; font-size: 16px; font-weight: bold; margin: 18px 0;">
        Current Dual Streak: ⚔️ ${streakCount} Days!
      </div>
      <p style="font-size: 14px; line-height: 1.5;">
        Don't let the streak die! Check it off before midnight to keep your flame burning.
      </p>
    `,
    ctaText: "Mark as Completed",
  });
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

/**
 * 3. Broken Streak Revive Ping
 */
const sendStreakReviveEmail = async (toEmail, toName, fromName, habitName) => {
  const subject = `✨ ${fromName} wants to revive your Dual Streak for "${habitName}"!`;
  const htmlContent = buildEmailHtml({
    bodyHtml: `
      <p style="font-size: 15px; line-height: 1.5;">Hey <strong>${toName}</strong>,</p>
      <p style="font-size: 15px; line-height: 1.5;">
        It's time for a fresh start! <strong>${fromName}</strong> sent you a nudge to revive your shared habit: <strong>${habitName}</strong>.
      </p>
      <p style="font-size: 14px; color: #6B5B47; line-height: 1.5;">
        Every great journey has pauses. Jump back in today and start building a new streak together!
      </p>
    `,
    ctaText: "Start Streak Today",
  });
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

module.exports = {
  sendDualHabitInviteEmail,
  sendStreakNudgeEmail,
  sendStreakReviveEmail,
};
