const BREVO_API_KEY = process.env.BREVO_API_KEY;
const SENDER_EMAIL = process.env.SENDER_EMAIL || "support@habitrack.app";
const SENDER_NAME = "HabitTracker";

/**
 * Sends a transactional email using Brevo's v3 REST API.
 */
const sendBrevoEmail = async ({ toEmail, toName, subject, htmlContent }) => {
  if (!BREVO_API_KEY) {
    console.warn("⚠️ BREVO_API_KEY is not set. Email skipped.");
    return false;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: SENDER_NAME, email: SENDER_EMAIL },
        to: [{ email: toEmail, name: toName || toEmail }],
        subject,
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Brevo API Error:", errorText);
      return false;
    }

    console.log(`✓ Email sent successfully to ${toEmail}`);
    return true;
  } catch (error) {
    console.error("Error sending email via Brevo:", error);
    return false;
  }
};

/**
 * 1. Dual Habit Invitation Email
 */
const sendDualHabitInviteEmail = async (toEmail, toName, fromName, habitName) => {
  const subject = `⚔️ ${fromName} invited you to a Dual Habit on HabitTracker!`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #E0B17D; padding: 24px; color: #2A1A0F;">
      <div style="max-width: 500px; margin: 0 auto; background-color: #F6EFE5; border-radius: 16px; border: 1px solid #CDB494; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h1 style="color: #7F2F07; margin-top: 0; font-size: 24px; font-style: italic;">HabitTracker</h1>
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
        <div style="text-align: center; margin-top: 28px;">
          <a href="https://habitrack-app.onrender.com" style="background-color: #AB5419; color: #FFFFFF; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">
            Open App & Accept
          </a>
        </div>
      </div>
    </div>
  `;
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

/**
 * 2. Daily Streak Saver Nudge Email
 */
const sendStreakNudgeEmail = async (toEmail, toName, fromName, habitName, streakCount) => {
  const subject = `🔥 Don't break the streak! ${fromName} completed "${habitName}"`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #E0B17D; padding: 24px; color: #2A1A0F;">
      <div style="max-width: 500px; margin: 0 auto; background-color: #F6EFE5; border-radius: 16px; border: 1px solid #CDB494; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h1 style="color: #7F2F07; margin-top: 0; font-size: 24px; font-style: italic;">HabitTracker</h1>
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
        <div style="text-align: center; margin-top: 24px;">
          <a href="https://habitrack-app.onrender.com" style="background-color: #AB5419; color: #FFFFFF; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">
            Mark as Completed
          </a>
        </div>
      </div>
    </div>
  `;
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

/**
 * 3. Broken Streak Revive Ping
 */
const sendStreakReviveEmail = async (toEmail, toName, fromName, habitName) => {
  const subject = `✨ ${fromName} wants to revive your Dual Streak for "${habitName}"!`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #E0B17D; padding: 24px; color: #2A1A0F;">
      <div style="max-width: 500px; margin: 0 auto; background-color: #F6EFE5; border-radius: 16px; border: 1px solid #CDB494; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        <h1 style="color: #7F2F07; margin-top: 0; font-size: 24px; font-style: italic;">HabitTracker</h1>
        <p style="font-size: 15px; line-height: 1.5;">Hey <strong>${toName}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.5;">
          It's time for a fresh start! <strong>${fromName}</strong> sent you a nudge to revive your shared habit: <strong>${habitName}</strong>.
        </p>
        <p style="font-size: 14px; color: #6B5B47; line-height: 1.5;">
          Every great journey has pauses. Jump back in today and start building a new streak together!
        </p>
        <div style="text-align: center; margin-top: 24px;">
          <a href="https://habitrack-app.onrender.com" style="background-color: #AB5419; color: #FFFFFF; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">
            Start Streak Today
          </a>
        </div>
      </div>
    </div>
  `;
  return sendBrevoEmail({ toEmail, toName, subject, htmlContent });
};

module.exports = {
  sendDualHabitInviteEmail,
  sendStreakNudgeEmail,
  sendStreakReviveEmail,
};
