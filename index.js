import { TokLeys, FileStorage } from 'tokleys';
import config from './config.js';
import { getUser, updateLastSeen } from './handler.js';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const commands = new Map();
const commandsPath = path.resolve('./commands');

async function loadCommands() {
  const files = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
  for (const file of files) {
    const filePath = path.join(commandsPath, file);
    const module = await import(pathToFileURL(filePath).href);
    const command = module.default;
    if (command && command.name) {
      commands.set(command.name, command);
      if (command.aliases) {
        command.aliases.forEach(alias => commands.set(alias, command));
      }
      console.log(`Comando cargado: ${command.name}`);
    }
  }
}

const client = new TokLeys({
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
    accessToken: config.tiktok.sessionId,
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
  });

  client.on('disconnected', ({ meta }) => {
    console.log('Desconectado:', meta);
  });

  client.on('error', (error) => {
    console.error(`[${error.code}]`, error.message);
  });

  client.on('message', async (message) => {
    if (!message.sender) return;

    const user = getUser(message.sender);
    if (!user) {
      console.log(`Nuevo usuario detectado: ${message.sender}`);
      updateLastSeen(message.sender);
    } else {
      updateLastSeen(message.sender);
    }

    if (!message.body || !message.body.startsWith(config.prefix)) return;

    const args = message.body.slice(config.prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command = commands.get(commandName);

    if (command) {
      try {
        await command.handler(message, args, client);
      } catch (err) {
        console.error(`Error en comando ${commandName}:`, err);
        await message.reply('❌ Ocurrió un error al ejecutar el comando.');
      }
    }
  });

  await client.connect();
}

startBot().catch(err => {
  console.error('Error al iniciar el bot:', err);
});
