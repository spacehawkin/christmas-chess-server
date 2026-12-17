# Christmas Chess connection server

A tiny server that introduces players to each other (random opponents, play-by-code, the players-online
counter and the lobby chat). Moves and chat messages go directly between players. This server never sees them.
Running your own is more reliable than the free public PeerJS service.

## Put it online (Render, free plan)

1. Make a free account at github.com (skip if you have one). Click **New repository**, name it
   `christmas-chess-server`, choose **Public**, then **Create repository**.
2. On the new repository page click **uploading an existing file**, drag in ALL the files from this folder
   (`package.json`, `server.js`, `render.yaml`, `README.md`, `.gitignore`) and click **Commit changes**.
3. Make a free account at render.com (you can sign in with GitHub).
4. In Render click **New +**, then **Web Service**, and connect the `christmas-chess-server` repository.
   Use these settings: Runtime **Node**, Build Command `npm install`, Start Command `npm start`,
   Instance Type **Free**. Click **Create Web Service**.
5. Wait a few minutes until it says **Live**. Render shows an address at the top, like
   `https://christmas-chess-server.onrender.com`. Open it: you should see a short line of text starting with
   `{"name":"PeerJS Server"`. That means it works.

## Point the game at it

1. In the game folder open `config.js` with any text editor (Notepad, TextEdit).
2. Remove the two slashes at the start of the `window.PEER_OPTS` line and replace `YOUR-SERVER-NAME.onrender.com`
   with your address from step 5, WITHOUT `https://`.
3. Save, then upload the whole game folder to Netlify again with **Drop new files**.

## Things to know

- On Render's free plan the server goes to sleep after 15 minutes with no traffic. While anybody has the game
  open it keeps getting traffic and stays awake. If nobody has played for a while, the first visitor may
  wait about a minute for it to wake up (the lobby box says "Connecting to the lobby…" and keeps retrying).
- The free plan has 750 hours a month, which covers one service running all month.
- To stop the sleeping you can pay for a paid Render plan (a few dollars a month).
- If you ever want to go back to the free public PeerJS service, put the two slashes back in `config.js`.
