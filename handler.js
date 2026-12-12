import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { getUser, updateLastSeen, addCoins } from './handler-db.js';

const commands = new Map();
const commandsPath = path.resolve('./commands');

export async function loadCommandsRecursive(dir, map) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const itemPath = path.join(dir, item);
    const stat = fs.statSync(itemPath);
    if (stat.isDirectory()) {
      await loadCommandsRecursive(itemPath, map);
    } else if (item.endsWith('.js')) {
      try {
        const fileUrl = pathToFileURL(itemPath).href;
        const module = await import(`${fileUrl}?update=${Date.now()}`);
        const cmd = module.default;
        if (cmd && cmd.name) {
          map.set(cmd.name.toLowerCase(), cmd);
          if (cmd.alias && Array.isArray(cmd.alias)) {
            for (const alias of cmd.alias) {
              if (!map.has(alias.toLowerCase())) {
                map.set(alias.toLowerCase(), cmd);
              }
            }
          }
        }
      } catch (err) {
        console.error(`Error cargando comando ${itemPath}:`, err);
      }
    }
  }
}

export async function loadCommands() {
  if (!fs.existsSync(commandsPath)) {
    fs.mkdirSync(commandsPath, { recursive: true });
  }
  commands.clear();
  await loadCommandsRecursive(commandsPath, commands);
  console.log(`[COMANDOS] Cargados ${commands.size} comandos`);
  return commands;
}

export async function handleMessage(client, message, config) {
  try {
    if (!message || !message.body) return;
    if (!message.sender) return;

    const user = getUser(message.sender);
    if (!user) {
      updateLastSeen(message.sender);
    } else {
      updateLastSeen(message.sender);
    }

    const body = message.body.trim();
    const prefix = config.prefix;
    if (!body.startsWith(prefix)) return;

    const args = body.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    if (!commandName) return;

    const cmd = commands.get(commandName);
    if (!cmd) {
      await message.reply(`❌ El comando \`${prefix}${commandName}\` no existe.\n> Usa \`${prefix}help\` para ver la lista.`);
      return;
    }

    if (cmd.isOwner && message.sender !== config.owner) {
      await message.reply('⛔ Este comando es exclusivo del owner.');
      return;
    }

    if (cmd.isGroup && !message.chat?.endsWith('@g.us')) {
      await message.reply('⛔ Este comando solo funciona en grupos.');
      return;
    }

    await cmd.run(client, message, args, prefix, commandName, args.join(' '));
  } catch (err) {
    console.error('[ERROR HANDLER]', err);
    try {
      await message.reply('❌ Ocurrió un error al ejecutar el comando.');
    } catch {}
  }
}
