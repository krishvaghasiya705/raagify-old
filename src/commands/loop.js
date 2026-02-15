import { queue } from "../player/queue.js";

export async function loop(interaction, count) {
  const q = queue.get(interaction.guild.id);
  if (!q) {
    return interaction.replied || interaction.deferred
      ? interaction.editReply("❌ No queue")
      : interaction.reply({ content: "❌ No queue", ephemeral: true });
  }

  q.loop = count;
  const loopMessage = count === 0 
    ? "🔁 Loop turned off" 
    : count === 1 
      ? "🔂 Loop set to current song" 
      : `🔁 Loop set to ${count} times`;

  if (!interaction.replied && !interaction.deferred) {
    await interaction.reply({ content: loopMessage, ephemeral: true });
  } else if (interaction.deferred) {
    await interaction.editReply(loopMessage);
  }
}
