import { Client, GatewayIntentBits } from "discord.js";
import dotenv from "dotenv";
import "dotenv/config";
import play from "play-dl";

import { playSong } from "./commands/play.js";
import { pause } from "./commands/pause.js";
import { resume } from "./commands/resume.js";
import { next } from "./commands/next.js";
import { disconnect } from "./commands/disconnect.js";
import { seek } from "./player/controls.js";
import { loop } from "./commands/loop.js";
import { handleMusicPanelInteraction } from "./player/musicPanel.js";

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

client.once("clientReady", () => {
  console.log("🎶 Raagify is ONLINE");
});

// Handle slash commands
client.on("interactionCreate", async (interaction) => {
  if (interaction.isChatInputCommand()) {
    try {
      const { commandName } = interaction;

      if (commandName === "play") {
        await playSong(interaction, interaction.options.getString("query"));
      }

      else if (commandName === "pause") {
        await interaction.reply({ content: "⏸ Paused", flags: 64 });
        pause(interaction);
      }

      else if (commandName === "resume") {
        await interaction.reply({ content: "▶️ Resumed", flags: 64 });
        resume(interaction);
      }

      else if (commandName === "next") {
        await interaction.reply({ content: "⏭ Skipped", flags: 64 });
        next(interaction);
      }

      else if (commandName === "disconnect") {
        await interaction.reply({ content: "👋 Disconnected", flags: 64 });
        disconnect(interaction);
      }

      else if (commandName === "seek") {
        const seconds = interaction.options.getInteger("seconds");
        await interaction.deferReply({ flags: 64 });
        await seek(interaction, seconds);
        await interaction.editReply(`⏩ Seeked ${seconds}s`);
      }

      else if (commandName === "loop") {
        const count = interaction.options.getInteger("count");
        await interaction.reply(`🔁 Loop set to ${count}`);
        loop(interaction, count);
      }
    } catch (err) {
      console.error("❌ Interaction Error:", err);

      if (!interaction.replied && !interaction.deferred) {
        await interaction.reply("❌ Internal error");
      }
    }
  }

  // Handle button interactions
  else if (interaction.isButton()) {
    if (interaction.customId.startsWith("music_")) {
      const playerFunctions = {
        pause,
        next,
        disconnect,
        loop,
        resume,
        // Add more functions as needed
        previous: () => {}, // Implement this
        shuffle: () => {},  // Implement this
        volumeUp: () => {}, // Implement this
        volumeDown: () => {}, // Implement this
        showQueue: () => {}, // Implement this
        toggleAutoplay: () => {} // Implement this
      };

      await handleMusicPanelInteraction(interaction);
    }
  }
});

client.login(process.env.TOKEN);