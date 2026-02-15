import { AudioPlayerStatus } from "@discordjs/voice";
import { queue } from "../player/queue.js";

export function resume(interaction) {
  const serverQueue = queue.get(interaction.guild.id);
  
  if (!serverQueue || !serverQueue.player) {
    // Only reply if this is NOT from a button
    if (interaction.isCommand && interaction.isCommand()) {
      return interaction.editReply("❌ Koi song nahi chal raha!");
    }
    return;
  }

  if (serverQueue.player.state.status === AudioPlayerStatus.Paused) {
    serverQueue.player.unpause();
    console.log("▶️ Resumed");
  }
}