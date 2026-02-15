import { queue } from "../player/queue.js";

export async function disconnect(interaction) {
  const q = queue.get(interaction.guild.id);
  if (!q) return;

  // Clean up all bot messages
  if (q.messages && q.messages.length > 0) {
    try {
      // Delete all stored messages
      await Promise.all(
        q.messages
          .filter(m => m && m.deletable)
          .map(m => m.delete().catch(console.error))
      );
      console.log(`Cleaned up ${q.messages.length} bot messages`);
    } catch (error) {
      console.error('Error cleaning up messages:', error);
    }
  }

  // Clean up the connection
  if (q.connection) {
    q.connection.destroy();
  }
  
  // Remove from queue
  queue.delete(interaction.guild.id);

  // Send a final message that will be cleaned up by the user
  await interaction.reply("👋 Raagify disconnected");
}
