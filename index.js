import { TokLeys, FileStorage } from 'tokleys';
import { TikTokAccountTransport } from 'tokleys/adapters/tiktok-account-transport.js';
import config from './config.js';
import { loadCommands, handleMessage } from './handler.js';

const transport = new TikTokAccountTransport({
  wsUrl: config.tiktok.wsUrl,
  heartbeatMs: 25000
});

const client = new TokLeys({
  transport: transport,
  storage: new FileStorage('./sessions/bot-session.json'),
  sessionId: 'kazuma',
  refreshHandler: async (currentCredentials) => {
    console.warn('refreshHandler llamado: implementa la renovación real.');
    return currentCredentials;
  }
});

async function startBot() {
  await loadCommands();

  await client.auth.setCredentials({
    accessToken: 'tiktok_session',
    metadata: {
      cookie: config.tiktok.cookie,
      sessionId: config.tiktok.sessionId,
      uidTt: config.tiktok.uidTt,
      csrfToken: config.tiktok.csrfToken,
      userAgent: config.tiktok.userAgent
    }
  });

  client.on('ready', () => {
    console.log(`✅ ${config.botName} conectado y listo.`);
    
    setTimeout(() => {
      console.log('🧪 [TEST] Disparando mensaje simulado...');
      transport.pushIncomingMessage({
        id: "test_1",
        sender: "usuario_prueba",
        chat: "chat_prueba",
        body: "#ping",
        type: "text"
      });
    }, 3000);
  });

  client.on('disconnected', ({ meta }) => {
    console.log('Desconectado:', meta);
  });

  client.on('error', (error) => {
    console.error(`[${error.code}]`, error.message);
  });

  client.on('message', async (message) => {
    await handleMessage(client, message, config);
  });

  await client.connect();
}

startBot().catch(err => {
  console.error('Error al iniciar el bot:', err);
});

setInterval(() => {
  process.stdout.write('');
}, 1000 * 60 * 60);
