const express = require("express");
const bodyParser = require("body-parser");
const TelegramBot = require("node-telegram-bot-api");
const ytdlp = require("yt-dlp-exec");
const fs = require("fs");

const app = express();
app.use(bodyParser.json());

const BOT_TOKEN = process.env.BOT_TOKEN;
const bot = new TelegramBot(BOT_TOKEN);

app.post("/api/bot", async (req, res) => {
  const update = req.body;
  bot.processUpdate(update); // process Telegram update
  res.sendStatus(200);
});

bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
    "👋 Send me a YouTube or Instagram link and I'll download it!"
  );
});

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const url = msg.text;

  if (!url.startsWith("http")) return;

  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    bot.sendMessage(chatId, "⏳ Downloading YouTube video...");
  } else if (url.includes("instagram.com")) {
    bot.sendMessage(chatId, "⏳ Downloading Instagram media...");
  } else {
    bot.sendMessage(chatId, "⚠️ Only YouTube and Instagram links are supported.");
    return;
  }

  try {
    const output = `/tmp/media_${Date.now()}.mp4`; // use /tmp for serverless
    await ytdlp(url, { output, format: "mp4" });
    await bot.sendVideo(chatId, output);
    fs.unlinkSync(output);
  } catch (error) {
    console.error(error);
    bot.sendMessage(chatId, "❌ Error downloading. Make sure the link is public.");
  }
});

module.exports = app;
