export const queue = new Map();

/*
queue structure:

guildId => {
  connection,
  player,
  songs: [],
  current: null,
  loop: 0,
  position: 0,
  messages: [], // Store bot messages for cleanup
  lastPanelMessage: null // Store the last music panel message
}
*/
