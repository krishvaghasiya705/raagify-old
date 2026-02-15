import { SlashCommandBuilder } from "discord.js";

export const commands = [
  new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a song by name or YouTube URL")
    .addStringOption(option =>
      option
        .setName("query")
        .setDescription("Song name or YouTube URL")
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("pause")
    .setDescription("Pause the current song"),

  new SlashCommandBuilder()
    .setName("resume")
    .setDescription("Resume the song"),

  new SlashCommandBuilder()
    .setName("next")
    .setDescription("Play next song"),

  // new SlashCommandBuilder()
  //   .setName("seek")
  //   .setDescription("Skip forward or backward in seconds")
  //   .addIntegerOption(option =>
  //     option
  //       .setName("seconds")
  //       .setDescription("Use +10 or -10")
  //       .setRequired(true)
  //   ),

  // new SlashCommandBuilder()
  //   .setName("loop")
  //   .setDescription("Loop current song n times")
  //   .addIntegerOption(option =>
  //     option
  //       .setName("count")
  //       .setDescription("Number of loops")
  //       .setRequired(true)
  //   ),

  new SlashCommandBuilder()
    .setName("disconnect")
    .setDescription("Disconnect Raagify"),
];
