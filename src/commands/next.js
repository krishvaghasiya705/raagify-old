import { queue } from "../player/queue.js";

export async function next(interaction) {
  const q = queue.get(interaction.guild.id);
  if (!q) {
    return interaction.replied || interaction.deferred 
      ? interaction.editReply("❌ No queue")
      : interaction.reply({ content: "❌ No queue", ephemeral: true });
  }

  q.player.stop();
  
  if (!interaction.replied && !interaction.deferred) {
    await interaction.reply({ content: "⏭ Next song", ephemeral: true });
  } else if (interaction.deferred) {
    await interaction.editReply("⏭ Next song");
  }
}
