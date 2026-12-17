# Christmas Chess connection server

Does two jobs:
1. Introduces players to each other for online games (signalling).
2. Keeps the last 100 lobby chat messages, at most 24 hours old, so people who arrive later can read them.

Deploy on Render (free plan): push this folder to GitHub, then Render > New > Web Service > pick the repo
(Build command `npm install`, Start command `npm start`, free plan). After pushing an update, Render redeploys on its own.

Good to know
- The chat history is kept in memory and in a small file. Render's free plan wipes files and sleeps the server after about
  15 minutes with nobody connected, so history survives players leaving but not a long empty night.
  For history that survives sleeping, use a paid Render instance with a disk (set CHAT_DIR to the disk's folder) or a free database.
- There is no moderation. Messages are cleaned (length, odd characters) and each address is limited to 30 posts a minute.
