import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } from "discord.js";
import { queue } from "./queue.js";

// Store active music panels (guildId -> messageId)
const activePanels = new Map();

// Store volume levels per guild (default 100%)
const guildVolumes = new Map();

/**
 * Creates and sends a music control panel with multiple fallback methods
 */
export async function createMusicPanel(interaction, trackInfo, queueLength, textChannel = null) {
  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("🎵 MUSIC PANEL")
    .addFields(
      { 
        name: "🎵 Now Playing", 
        value: trackInfo.title || "Unknown Track",
        inline: false 
      },
      { 
        name: "🎤 Requested By", 
        value: `<@${interaction.user.id}>`,
        inline: true 
      },
      { 
        name: "⏱️ Duration", 
        value: trackInfo.duration || "Unknown",
        inline: true 
      },
      { 
        name: "👤 Artist", 
        value: trackInfo.author || "Unknown",
        inline: true 
      },
      { 
        name: "📋 Queue", 
        value: queueLength > 0 ? `${queueLength} songs in queue` : "No songs in queue",
        inline: false 
      }
    )
    .setTimestamp();

  // Create control buttons
  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("music_previous")
        .setLabel("⏮️")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_pause")
        .setLabel("⏸️")
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId("music_resume")
        .setLabel("▶️")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("music_skip")
        .setLabel("⏭️")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_stop")
        .setLabel("⏹️")
        .setStyle(ButtonStyle.Danger)
    );

  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId("music_loop")
        .setLabel("🔁 Loop")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_shuffle")
        .setLabel("🔀 Shuffle")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_volume_up")
        .setLabel("🔊")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_volume_down")
        .setLabel("🔉")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("music_playlist")
        .setLabel("📜 Queue")
        .setStyle(ButtonStyle.Secondary)
    );

  // Try multiple methods to send the music panel
  console.log("Attempting to create music panel...");

  // Method 1: Try interaction followUp (most reliable)
  try {
    console.log("Trying interaction followUp...");
    const message = await interaction.followUp({ 
      embeds: [embed], 
      components: [row1, row2],
      ephemeral: false
    });
    
    console.log("✅ Music panel created via followUp");
    activePanels.set(interaction.guild.id, message.id);
    return message;
  } catch (error) {
    console.log("❌ FollowUp failed:", error.message);
  }

  // Method 2: Try to send to the original text channel
  try {
    const channelToUse = textChannel || interaction.channel;
    if (channelToUse && channelToUse.type === 0) { // Text channel
      console.log("Trying to send to text channel:", channelToUse.name);
      const message = await channelToUse.send({ 
        embeds: [embed], 
        components: [row1, row2] 
      });
      
      console.log("✅ Music panel created in text channel");
      activePanels.set(interaction.guild.id, message.id);
      return message;
    }
  } catch (error) {
    console.log("❌ Text channel send failed:", error.message);
  }

  // Method 3: Try to find any text channel the bot can send to
  try {
    console.log("Looking for any available text channel...");
    const availableChannel = interaction.guild.channels.cache.find(ch => {
      if (ch.type !== 0) return false; // Not a text channel
      try {
        const botMember = interaction.guild.members.me;
        return ch.permissionsFor(botMember).has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks]);
      } catch (e) {
        return false;
      }
    });

    if (availableChannel) {
      console.log("Found available channel:", availableChannel.name);
      const message = await availableChannel.send({ 
        embeds: [embed], 
        components: [row1, row2] 
      });
      
      console.log("✅ Music panel created in available channel");
      activePanels.set(interaction.guild.id, message.id);
      return message;
    }
  } catch (error) {
    console.log("❌ Available channel send failed:", error.message);
  }

  // Method 4: Last resort - try editReply if interaction was deferred
  try {
    if (interaction.deferred) {
      console.log("Trying editReply as last resort...");
      const message = await interaction.editReply({ 
        embeds: [embed], 
        components: [row1, row2]
      });
      
      console.log("✅ Music panel created via editReply");
      activePanels.set(interaction.guild.id, message.id);
      return message;
    }
  } catch (error) {
    console.log("❌ EditReply failed:", error.message);
  }

  console.error("❌ All methods failed to create music panel");
  return null;
}

/**
 * Updates existing music panel
 */
export async function updateMusicPanel(interaction, trackInfo, queueLength, textChannel = null) {
  const panelMessageId = activePanels.get(interaction.guild.id);
  
  if (!panelMessageId) {
    return createMusicPanel(interaction, trackInfo, queueLength, textChannel);
  }

  try {
    const channelToUse = textChannel || interaction.channel;
    const message = await channelToUse.messages.fetch(panelMessageId);
    
    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setTitle("🎵 MUSIC PANEL")
      .addFields(
        { 
          name: "🎵 Now Playing", 
          value: trackInfo.title || "Unknown Track",
          inline: false 
        },
        { 
          name: "🎤 Requested By", 
          value: `<@${interaction.user.id}>`,
          inline: true 
        },
        { 
          name: "⏱️ Duration", 
          value: trackInfo.duration || "Unknown",
          inline: true 
        },
        { 
          name: "👤 Artist", 
          value: trackInfo.author || "Unknown",
          inline: true 
        },
        { 
          name: "📋 Queue", 
          value: queueLength > 0 ? `${queueLength} songs in queue` : "No songs in queue",
          inline: false 
        }
      )
      .setTimestamp();

    await message.edit({ embeds: [embed] });
    return message;
  } catch (error) {
    console.error("Error updating panel:", error);
    return createMusicPanel(interaction, trackInfo, queueLength, textChannel);
  }
}

/**
 * Removes music panel when music stops
 */
export function removeMusicPanel(guildId) {
  activePanels.delete(guildId);
}

/**
 * Handles music panel button interactions
 */
export async function handleMusicPanelInteraction(interaction) {
  const serverQueue = queue.get(interaction.guild.id);
  
  if (!serverQueue) {
    return interaction.reply({ 
      content: "❌ Koi song nahi chal raha!", 
      ephemeral: true 
    });
  }

  switch (interaction.customId) {
    case "music_pause":
      serverQueue.player.pause();
      await interaction.reply({ content: "⏸️ Paused", ephemeral: true });
      break;
      
    case "music_resume":
      serverQueue.player.unpause();
      await interaction.reply({ content: "▶️ Resumed", ephemeral: true });
      break;
      
    case "music_skip":
      await interaction.reply({ content: "⏭️ Skipped", ephemeral: true });
      serverQueue.player.stop();
      break;
      
    case "music_stop":
      serverQueue.songs = [];
      serverQueue.player.stop();
      await interaction.reply({ content: "⏹️ Stopped", ephemeral: true });
      break;
      
    case "music_previous":
      await interaction.reply({ 
        content: "⏮️ Previous song feature coming soon!", 
        ephemeral: true 
      });
      break;
      
    case "music_loop":
      await interaction.reply({ 
        content: "🔁 Loop feature coming soon!", 
        ephemeral: true 
      });
      break;
      
    case "music_shuffle":
      await interaction.reply({ 
        content: "🔀 Shuffle feature coming soon!", 
        ephemeral: true 
      });
      break;
      
    case "music_volume_up":
      {
        const currentVolume = guildVolumes.get(interaction.guild.id) || 100;
        const newVolume = Math.min(currentVolume + 10, 200);
        guildVolumes.set(interaction.guild.id, newVolume);
        
        if (serverQueue.player.state.resource && serverQueue.player.state.resource.volume) {
          serverQueue.player.state.resource.volume.setVolume(newVolume / 100);
        }
        
        await interaction.reply({ 
          content: `🔊 Volume: ${newVolume}%`, 
          ephemeral: true 
        });
      }
      break;
      
    case "music_volume_down":
      {
        const currentVolume = guildVolumes.get(interaction.guild.id) || 100;
        const newVolume = Math.max(currentVolume - 10, 0);
        guildVolumes.set(interaction.guild.id, newVolume);
        
        if (serverQueue.player.state.resource && serverQueue.player.state.resource.volume) {
          serverQueue.player.state.resource.volume.setVolume(newVolume / 100);
        }
        
        await interaction.reply({ 
          content: `🔉 Volume: ${newVolume}%`, 
          ephemeral: true 
        });
      }
      break;
      
    case "music_playlist":
      {
        if (serverQueue.songs.length === 0) {
          return interaction.reply({ 
            content: "📜 Queue is empty!", 
            ephemeral: true 
          });
        }

        const queueList = serverQueue.songs
          .slice(0, 10)
          .map((song, index) => `${index + 1}. ${song.title}`)
          .join('\n');

        const embed = new EmbedBuilder()
          .setColor("#5865F2")
          .setTitle("📜 Music Queue")
          .setDescription(queueList)
          .setFooter({ text: `Showing ${Math.min(serverQueue.songs.length, 10)} of ${serverQueue.songs.length} songs` });

        await interaction.reply({ 
          embeds: [embed], 
          ephemeral: true 
        });
      }
      break;
      
    default:
      await interaction.reply({ 
        content: "❌ Unknown button!", 
        ephemeral: true 
      });
  }
}