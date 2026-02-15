import { queue } from "../player/queue.js";

export async function skip(interaction) {
  const q = queue.get(interaction.guild.id);
  if (!q) {
    return interaction.replied || interaction.deferred 
      ? interaction.editReply("❌ No queue")
      : interaction.reply({ content: "❌ No queue", ephemeral: true });
  }

  if (q.songs.length <= 1) {
    return interaction.replied || interaction.deferred
      ? interaction.editReply("❌ No more songs in queue")
      : interaction.reply({ content: "❌ No more songs in queue", ephemeral: true });
  }

  const currentSong = q.songs[0];
  q.player.stop();
  
  if (!interaction.replied && !interaction.deferred) {
    await interaction.reply({ 
      content: `⏭ Skipped: **${currentSong.title}**`,
      ephemeral: true 
    });
  } else if (interaction.deferred) {
    await interaction.editReply(`⏭ Skipped: **${currentSong.title}**`);
  }
}