#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import { platform } from 'os';

const execAsync = promisify(exec);

console.log('🎵 Raagify Setup Script\n');

async function checkYtDlp() {
  try {
    const { stdout } = await execAsync('yt-dlp --version');
    console.log('✅ yt-dlp is installed:', stdout.trim());
    return true;
  } catch (error) {
    console.log('❌ yt-dlp not found');
    return false;
  }
}

async function checkFFmpeg() {
  try {
    const { stdout } = await execAsync('ffmpeg -version');
    const version = stdout.split('\n')[0];
    console.log('✅ FFmpeg is available:', version);
    return true;
  } catch (error) {
    console.log('⚠️ FFmpeg not found in PATH (using ffmpeg-static)');
    return false;
  }
}

function getInstallInstructions() {
  const os = platform();
  
  console.log('\n📋 Installation Instructions:\n');
  
  if (os === 'win32') {
    console.log('Windows:');
    console.log('1. Download yt-dlp.exe from: https://github.com/yt-dlp/yt-dlp/releases');
    console.log('2. Place it in a folder in your PATH or in the project directory');
    console.log('3. Or install via pip: pip install yt-dlp');
  } else if (os === 'darwin') {
    console.log('macOS:');
    console.log('1. Using Homebrew: brew install yt-dlp');
    console.log('2. Using pip: pip install yt-dlp');
  } else {
    console.log('Linux:');
    console.log('1. Using pip: pip install yt-dlp');
    console.log('2. Using package manager (Ubuntu): sudo apt install yt-dlp');
    console.log('3. Using package manager (Arch): sudo pacman -S yt-dlp');
  }
  
  console.log('\nFor FFmpeg:');
  if (os === 'win32') {
    console.log('- Download from: https://ffmpeg.org/download.html');
    console.log('- Or the bot will use the included ffmpeg-static package');
  } else if (os === 'darwin') {
    console.log('- Using Homebrew: brew install ffmpeg');
  } else {
    console.log('- Ubuntu: sudo apt install ffmpeg');
    console.log('- Arch: sudo pacman -S ffmpeg');
  }
}

async function testSearch() {
  console.log('\n🔍 Testing search functionality...\n');
  
  try {
    const { stdout } = await execAsync('yt-dlp --no-cookies --dump-json --no-warnings "ytsearch1:never gonna give you up"');
    const data = JSON.parse(stdout.trim().split('\n')[0]);
    console.log('✅ Search test successful:', data.title);
    console.log('   Duration:', Math.floor(data.duration / 60) + 'm ' + (data.duration % 60) + 's');
    console.log('   Uploader:', data.uploader);
  } catch (error) {
    console.log('❌ Search test failed:', error.message);
  }
}

async function main() {
  const ytdlpInstalled = await checkYtDlp();
  const ffmpegInstalled = await checkFFmpeg();
  
  if (!ytdlpInstalled) {
    getInstallInstructions();
    console.log('\n⚠️ Please install yt-dlp before running the bot');
    process.exit(1);
  }
  
  await testSearch();
  
  console.log('\n🎉 Setup complete! You can now run:');
  console.log('   npm run deploy  # Deploy slash commands');
  console.log('   npm start       # Start the bot');
  console.log('\n💡 Don\'t forget to set your Discord bot token in .env file!');
}

main().catch(console.error);