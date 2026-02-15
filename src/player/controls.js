import play from "play-dl";
import { createAudioResource } from "@discordjs/voice";
import { queue } from "./queue.js";

export async function seek(interaction, seconds) {
  const q = queue.get(interaction.guild.id);
  if (!q || !q.current) return;

  q.position += seconds;
  if (q.position < 0) q.position = 0;

  try {
    // Get video info first
    const info = await play.video_info(q.current.url);
    
    // Create stream with seek position
    const stream = await play.stream_from_info(info, {
      seek: q.position,
      quality: 0, // Start with lowest quality
      discordPlayerCompatibility: true
    }).catch(async err => {
      console.error('Error with quality 0, trying quality 1:', err);
      return play.stream_from_info(info, {
        seek: q.position,
        quality: 1,
        discordPlayerCompatibility: true
      });
    });

    if (!stream) throw new Error('Could not create stream');

    const resource = createAudioResource(stream.stream, {
      inputType: stream.type,
    });

    q.player.play(resource);
    await interaction.reply(`⏩ Seeked ${seconds}s`);
  } catch (error) {
    console.error('Error seeking:', error);
    await interaction.reply('❌ Could not seek. Please try again.');
  }
}