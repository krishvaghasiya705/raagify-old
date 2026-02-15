import { REST, Routes } from "discord.js";
import dotenv from "dotenv";
import { commands } from "./commands.js";

dotenv.config();

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

(async () => {
  try {
    console.log("⏳ Deploying Raagify slash commands...");

    // Deploy both guild and global commands
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
      { body: commands.map(cmd => cmd.toJSON()) }
    );
    
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: commands.map(cmd => cmd.toJSON()) }
    );

    console.log("✅ Slash commands deployed");
  } catch (error) {
    console.error(error);
  }
})();
