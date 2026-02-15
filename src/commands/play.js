import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus,
  StreamType,
} from "@discordjs/voice";
import play from "play-dl";
import { queue } from "../player/queue.js";
import { exec } from "child_process";
import { promisify } from "util";
import { createMusicPanel, updateMusicPanel } from "../player/musicPanel.js";

const execAsync = promisify(exec);

async function getDirectStreamUrl(videoUrl) {
  try {
    // Get direct audio URL from yt-dlp with cookies for age-restricted content
    const { stdout } = await execAsync(
      `yt-dlp -f bestaudio --get-url --no-warnings --cookies "youtube-cookies.txt" "${videoUrl}"`
    );
    const streamUrl = stdout.trim();
    console.log('Got direct stream URL');
    return streamUrl;
  } catch (error) {
    console.error('yt-dlp error:', error.message);
    // Try without cookies as fallback
    try {
      console.log('Retrying without cookies...');
      const { stdout } = await execAsync(
        `yt-dlp -f bestaudio --get-url --no-warnings "${videoUrl}"`
      );
      const streamUrl = stdout.trim();
      console.log('Got direct stream URL (without cookies)');
      return streamUrl;
    } catch (fallbackError) {
      console.error('yt-dlp fallback error:', fallbackError.message);
      throw fallbackError;
    }
  }
}

async function searchWithYtDlp(query) {
  try {
    console.log('Searching with yt-dlp:', query);
    const { stdout } = await execAsync(
      `yt-dlp --dump-json --no-warnings --cookies "youtube-cookies.txt" "ytsearch1:${query}"`
    );
    const data = JSON.parse(stdout.trim().split('\n')[0]);
    
    return {
      title: data.title,
      url: data.webpage_url,
      videoId: data.id,
      duration: data.duration,
      thumbnail: data.thumbnail || `https://i.ytimg.com/vi/${data.id}/hqdefault.jpg`,
      author: data.uploader || data.channel || "Unknown"
    };
  } catch (error) {
    console.error('yt-dlp search error:', error.message);
    // Try without cookies as fallback
    try {
      console.log('Retrying yt-dlp search without cookies...');
      const { stdout } = await execAsync(
        `yt-dlp --dump-json --no-warnings "ytsearch1:${query}"`
      );
      const data = JSON.parse(stdout.trim().split('\n')[0]);
      
      return {
        title: data.title,
        url: data.webpage_url,
        videoId: data.id,
        duration: data.duration,
        thumbnail: data.thumbnail || `https://i.ytimg.com/vi/${data.id}/hqdefault.jpg`,
        author: data.uploader || data.channel || "Unknown"
      };
    } catch (fallbackError) {
      console.error('yt-dlp search fallback error:', fallbackError.message);
      throw fallbackError;
    }
  }
}

function formatDuration(seconds) {
  if (!seconds) return "Unknown";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export async function playSong(interaction, query) {
  await interaction.deferReply({ flags: 64 }); // 64 is the ephemeral flag

  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel)
    return interaction.editReply("🎧 Pehle voice channel join kar bhai");

  let song;

  try {
    if (query.includes("youtube") || query.includes("youtu.be")) {
      let videoId;
      if (query.includes("youtube.com")) {
        const url = new URL(query);
        videoId = url.searchParams.get("v");
      } else {
        videoId = query.split("youtu.be/")[1]?.split("?")[0];
      }

      if (!videoId) throw new Error("Could not extract video ID from URL");

      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
      
      try {
        const info = await play.video_info(videoUrl);
        song = {
          title: info.video_details.title,
          url: videoUrl,
          videoId: videoId,
          duration: info.video_details.durationInSec,
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          requestedBy: interaction.user.id,
          author: info.video_details.channel?.name || "Unknown",
        };
      } catch (e) {
        song = {
          title: "YouTube Video",
          url: videoUrl,
          videoId: videoId,
          duration: 0,
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          requestedBy: interaction.user.id,
          author: "Unknown",
        };
      }

      console.log("Video info fetched:", { title: song.title, videoId });
    } else {
      // Try play-dl search first
      let searchResult = null;
      try {
        const search = await play.search(query, { limit: 1 });
        if (search && search.length > 0) {
          searchResult = search[0];
        }
      } catch (error) {
        console.error('play-dl search failed:', error.message);
        console.log('Falling back to yt-dlp search...');
      }

      // If play-dl failed or returned no results, use yt-dlp
      if (!searchResult) {
        try {
          const ytdlpResult = await searchWithYtDlp(query);
          song = {
            title: ytdlpResult.title,
            url: ytdlpResult.url,
            videoId: ytdlpResult.videoId,
            duration: ytdlpResult.duration,
            thumbnail: ytdlpResult.thumbnail,
            requestedBy: interaction.user.id,
            author: ytdlpResult.author,
          };
          console.log("yt-dlp search result:", {
            title: song.title,
            url: song.url,
            videoId: song.videoId,
          });
        } catch (ytdlpError) {
          console.error('Both search methods failed');
          return interaction.editReply("❌ Kuch nahi mila bhai");
        }
      } else {
        // Use play-dl result
        const video = searchResult;
        let videoId = video.id || video.videoId || video.video_id;
        let videoUrl = video.url || video.link || video.video_url;

        if (!videoUrl && videoId) {
          videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
        }

        if (!videoUrl) {
          console.error("Search result structure:", {
            keys: Object.keys(video),
            video: video,
          });
          return interaction.editReply("❌ Kuch nahi mila bhai");
        }

        if (!videoId && videoUrl) {
          const urlMatch = videoUrl.match(
            /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/
          );
          if (urlMatch) {
            videoId = urlMatch[1];
          }
        }

        song = {
          title: video.title,
          url: videoUrl,
          videoId: videoId,
          duration: video.durationInSec,
          thumbnail:
            video.thumbnails?.[0]?.url ||
            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          requestedBy: interaction.user.id,
          author: video.channel?.name || "Unknown",
        };

        console.log("play-dl search result:", {
          title: song.title,
          url: song.url,
          videoId: song.videoId,
        });
      }
    }
  } catch (err) {
    console.error("❌ Search error:", err);
    return interaction.editReply("❌ Song load nahi hua");
  }

  let serverQueue = queue.get(interaction.guild.id);

  if (!serverQueue) {
    const player = createAudioPlayer();

    const connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId: interaction.guild.id,
      adapterCreator: interaction.guild.voiceAdapterCreator,
      selfDeaf: false,
      selfMute: false,
    });

    serverQueue = {
      connection,
      player,
      songs: [],
      current: null,
      interaction: interaction, // Store interaction for panel updates
      textChannel: interaction.channel, // Store text channel for messages
      messages: [], // Store bot messages for cleanup
      lastPanelMessage: null // Store the last music panel message
    };

    queue.set(interaction.guild.id, serverQueue);
    
    // Subscribe player to connection
    const subscription = connection.subscribe(player);
    
    if (!subscription) {
      console.error(' Failed to subscribe player to connection');
      connection.destroy();
      return interaction.editReply(" Voice connection failed");
    }
    
    console.log(' Player subscribed to voice connection');

    player.on(AudioPlayerStatus.Idle, () => {
      playNext(interaction.guild.id);
    });
    
    player.on(AudioPlayerStatus.Playing, () => {
      console.log(' Player status: Playing');
    });
    
    player.on(AudioPlayerStatus.Paused, () => {
      console.log(' Player status: Paused');
    });
  } else {
    // Update interaction reference for existing queue
    serverQueue.interaction = interaction;
  }

  serverQueue.songs.push(song);

  // Store the reply message for cleanup
  const replyMessage = !serverQueue.current 
    ? await interaction.editReply(` Playing: **${song.title}**`)
    : await interaction.editReply(` Added to queue: **${song.title}**`);
  
  // Store the message for cleanup
  if (serverQueue.messages) {
    serverQueue.messages.push(replyMessage);
  }

  if (!serverQueue.current) {
    playNext(interaction.guild.id);
  } else {
    // Update music panel with new queue length
    const trackInfo = {
      title: serverQueue.current.title,
      duration: formatDuration(serverQueue.current.duration),
      author: serverQueue.current.author,
    };
    await updateMusicPanel(interaction, trackInfo, serverQueue.songs.length + 1, serverQueue.textChannel);
  }
}

async function playNext(guildId) {
  try {
    const serverQueue = queue.get(guildId);
    if (!serverQueue) {
      console.log("No server queue found for guild:", guildId);
      return;
    }

    if (serverQueue.player.state.status === AudioPlayerStatus.Playing) {
      console.log("Player is already playing, waiting...");
      return;
    }

    const song = serverQueue.songs.shift();
    if (!song) {
      console.log("No more songs in queue, disconnecting...");
      if (serverQueue.connection) {
        serverQueue.connection.destroy();
      }
      queue.delete(guildId);
      return;
    }

    console.log("Attempting to play song:", song.title);
    serverQueue.current = song;

    // Create/Update Music Panel - with error handling
    const trackInfo = {
      title: song.title,
      duration: formatDuration(song.duration),
      author: song.author,
    };
    
    if (serverQueue.interaction) {
      try {
        console.log("Attempting to create music panel...");
        const panelMessage = await createMusicPanel(serverQueue.interaction, trackInfo, serverQueue.songs.length, serverQueue.textChannel);
        if (panelMessage) {
          console.log("✅ Music panel created successfully");
          // Store the panel message for cleanup
          if (serverQueue.messages) {
            serverQueue.messages.push(panelMessage);
          }
          serverQueue.lastPanelMessage = panelMessage;
        } else {
          console.log("❌ Music panel creation returned null");
        }
      } catch (panelError) {
        console.error("❌ Error creating music panel:", panelError.message);
        // Continue without panel if there's a permission error
      }
    }

    try {
      let videoUrl = song.url;
      if (!videoUrl && song.videoId) {
        videoUrl = `https://www.youtube.com/watch?v=${song.videoId}`;
      }

      if (!videoUrl) {
        throw new Error("No valid URL or video ID available");
      }

      console.log("Creating stream for:", videoUrl);

      // Get direct stream URL using yt-dlp
      const streamUrl = await getDirectStreamUrl(videoUrl);
      
      // Use FFmpeg to process the direct stream URL
      const { spawn } = await import('child_process');
      
      const ffmpeg = spawn('ffmpeg', [
        '-reconnect', '1',
        '-reconnect_streamed', '1',
        '-reconnect_delay_max', '5',
        '-i', streamUrl,
        '-analyzeduration', '0',
        '-loglevel', 'error',
        '-vn',
        '-f', 's16le',
        '-ar', '48000',
        '-ac', '2',
        'pipe:1'
      ]);

      let hasStarted = false;

      ffmpeg.stdout.once('readable', () => {
        hasStarted = true;
        console.log('✅ FFmpeg started streaming audio');
      });

      ffmpeg.stderr.on('data', (data) => {
        console.error('FFmpeg error:', data.toString().trim());
      });

      ffmpeg.on('error', (err) => {
        console.error('FFmpeg spawn error:', err);
        playNext(guildId);
      });

      ffmpeg.on('close', (code) => {
        if (code !== 0 && code !== null) {
          console.error('FFmpeg exited with code:', code);
          if (!hasStarted) {
            console.error('Stream never started, trying next song');
            playNext(guildId);
          }
        }
      });

      const resource = createAudioResource(ffmpeg.stdout, {
        inputType: StreamType.Raw,
        inlineVolume: true,
      });
      
      console.log('Resource created, metadata:', {
        readable: resource.readable,
        ended: resource.ended,
        playbackDuration: resource.playbackDuration
      });

      // Set up player listeners
      serverQueue.player.removeAllListeners();

      serverQueue.player.on(AudioPlayerStatus.Idle, () => {
        console.log("Song finished, playing next...");
        ffmpeg.kill();
        playNext(guildId);
      });

      serverQueue.player.on("error", (error) => {
        console.error("Player error:", error);
        ffmpeg.kill();
        playNext(guildId);
      });
      
      serverQueue.player.on(AudioPlayerStatus.Playing, () => {
        console.log("🎵 Player is now PLAYING");
      });

      console.log("Starting playback...");
      serverQueue.player.play(resource);
      
      // Check player state after starting
      setTimeout(() => {
        console.log('Player state after 1s:', serverQueue.player.state.status);
      }, 999999999999999);

    } catch (error) {
      console.error("Error playing song:", error);
      playNext(guildId);
    }
  } catch (error) {
    console.error("Fatal error in playNext:", error);
    const serverQueue = queue.get(guildId);
    if (serverQueue) {
      if (serverQueue.connection && typeof serverQueue.connection.destroy === 'function') {
        try {
          serverQueue.connection.destroy();
        } catch (destroyError) {
          console.error("Error destroying connection:", destroyError);
        }
      }
      queue.delete(guildId);
    }
  }
}