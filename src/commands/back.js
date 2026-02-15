import { queue } from "../player/queue.js";

export async function back(interaction) {
  const q = queue.get(interaction.guild.id);
  if (!q) {
    return interaction.replied || interaction.deferred 
      ? interaction.editReply("❌ No queue")
      : interaction.reply({ content: "❌ No queue", ephemeral: true });
  }

  if (!q.history || q.history.length === 0) {
    return interaction.replied || interaction.deferred
      ? interaction.editReply("❌ No previous songs in history")
      : interaction.reply({ content: "❌ No previous songs in history", ephemeral: true });
  }

  // Add current song to beginning of queue
  if (q.songs[0]) {
    q.songs.unshift(q.songs[0]);
  }
  
  // Get the last played song from history
  const previousSong = q.history.pop();
  q.songs[0] = previousSong;
  
  q.player.stop();
  
  if (!interaction.replied && !interaction.deferred) {
    await interaction.reply({ 
      content: `⏮️ Playing previous song: **${previousSong.title}**`,
      ephemeral: true 
    });
  } else if (interaction.deferred) {
    await interaction.editReply(`⏮️ Playing previous song: **${previousSong.title}**`);
  }
}