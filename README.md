# Raagify - Discord Music Bot

A dynamic Discord music bot that can play songs using multiple fallback methods for reliable music streaming, with support for age-restricted content.

## Features

- **Age-Restricted Content Support**: Automatically uses cookies when needed for age-restricted videos
- **Multiple Search Methods**: Uses play-dl with yt-dlp fallback for maximum reliability
- **Dynamic Fallbacks**: Automatically tries different methods if one fails
- **Direct URL Support**: Supports YouTube URLs and search queries
- **Music Controls**: Play, pause, resume, skip, loop, and more
- **Queue Management**: Add multiple songs to queue
- **Interactive Music Panel**: Button-based controls

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Install yt-dlp**
   - Windows: Download from [yt-dlp releases](https://github.com/yt-dlp/yt-dlp/releases) and add to PATH
   - Linux/Mac: `pip install yt-dlp` or use package manager

3. **Configure Environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Discord bot token:
   ```
   TOKEN=your_discord_bot_token_here
   ```

4. **Optional: YouTube API Key**
   For enhanced search capabilities, add a YouTube API key to `.env`:
   ```
   YOUTUBE_API_KEY=your_youtube_api_key_here
   ```
   Get one from [Google Cloud Console](https://console.developers.google.com/) and enable YouTube Data API v3.

5. **Deploy Slash Commands**
   ```bash
   npm run deploy
   ```

6. **Start the Bot**
   ```bash
   npm start
   ```

## How It Works

The bot uses a multi-layered approach to find and play music:

### Search Methods (in order of preference):

1. **play-dl (Primary)**: Fast YouTube search using play-dl library
2. **yt-dlp (Fallback)**: Uses yt-dlp with cookie support when play-dl fails
3. **Automatic Fallback**: Seamlessly switches between methods for maximum reliability

### Audio Streaming:

- Uses yt-dlp to get direct audio stream URLs with automatic cookie authentication for age-restricted content
- Falls back to cookie-free mode for regular videos
- Processes audio through FFmpeg for optimal Discord streaming
- Supports reconnection and error recovery

## Performance Testing

Test the bot's search performance:

```bash
# Test multiple queries with performance metrics
npm run test-performance

# Test a single query
npm run test-single "song name"
```

The bot is optimized for fast responses:
- **Target**: 1-10 seconds response time
- **Caching**: Search results cached for 10 minutes
- **Parallel Search**: Multiple search methods run simultaneously
- **Timeouts**: Aggressive timeouts prevent hanging

##

- `/play <song name or URL>` - Play a song or add to queue
- `/pause` - Pause current song
- `/resume` - Resume paused song
- `/next` - Skip to next song
- `/disconnect` - Leave voice channel
- `/loop <count>` - Set loop count
- `/seek <seconds>` - Seek to position

## Testing Search Methods

Test different search methods:
```bash
npm run test-search "song name"
```

## Troubleshooting

### Common Issues:

1. **"yt-dlp not found"**
   - Install yt-dlp and ensure it's in your PATH
   - Test with: `yt-dlp --version`

2. **"All search strategies failed"**
   - Check internet connection
   - Try a different search term
   - Some videos may be region-blocked

3. **Audio not playing**
   - Ensure FFmpeg is installed
   - Check bot permissions in voice channel
   - Try a different song

### Dependencies:

- **yt-dlp**: For YouTube video information and stream extraction
- **FFmpeg**: For audio processing (usually included with ffmpeg-static)
- **Node.js**: Version 16+ recommended

## Advantages Over Cookie-Based Solutions

- **No Authentication Required**: Works without YouTube login
- **More Reliable**: Multiple fallback methods
- **Privacy Friendly**: No personal data or cookies needed
- **Easier Setup**: No need to extract browser cookies
- **Better Compliance**: Respects YouTube's terms better than cookie extraction

## Contributing

Feel free to submit issues and pull requests to improve the bot's functionality and reliability.