import 'dotenv/config';

export default {
  botName: process.env.BOT_NAME,
  prefix: process.env.BOT_PREFIX,
  owner: process.env.BOT_OWNER || null,
  tiktok: {
    cookie: process.env.TIKTOK_COOKIE,
    sessionId: process.env.TIKTOK_SESSION_ID,
    uidTt: process.env.TIKTOK_UID_TT,
    csrfToken: process.env.TIKTOK_CSRF_TOKEN,
    userAgent: process.env.TIKTOK_USER_AGENT,
    wsUrl: process.env.TIKTOK_WS_URL
  }
};
