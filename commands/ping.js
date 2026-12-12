import { addCoins, getUser } from '../handler-db.js';

export default {
  name: 'ping',
  alias: ['p'],
  category: 'general',
  description: 'Responde pong y te da monedas',

  async run(client, message, args, prefix, commandName, text) {
    addCoins(message.sender, 5);
    const user = getUser(message.sender);
    await message.reply(`🏓 Pong!\n💰 Tienes ${user?.coins || 0} monedas.`);
  }
};
