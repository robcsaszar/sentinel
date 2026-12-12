import { randomBytes, randomUUID } from "node:crypto";
import express from "express";
import { WebSocketServer } from "ws";
import { requirePlayer } from "./auth.js";
import { rooms } from "./store.js";
import { broadcastRoom } from "./ws.js";

const app = express();
app.use(express.json({ limit: "16kb" }));
app.use(express.static("static"));

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Strict-Transport-Security", "max-age=31536000");
  next();
});

const server = app.listen(3000);
const wss = new WebSocketServer({ server });

app.post("/api/rooms", (_req, res) => {
  const code = randomBytes(3).toString("hex");
  const hostId = randomUUID();
  rooms.set(code, { code, hostId, players: [] });
  res.json({ code, hostId });
});

app.post("/api/rooms/:code/join", (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room) return res.status(404).json({ error: "not found" });
  const nickname = String(req.body.nickname ?? "").slice(0, 24);
  const player = { id: randomUUID(), nickname, score: 0, token: randomBytes(32).toString("hex") };
  room.players.push(player);
  broadcastRoom(wss, room);
  res.json({ playerId: player.id, token: player.token });
});

app.get("/api/rooms/:code", (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room) return res.status(404).json({ error: "not found" });
  res.json({ code: room.code, players: room.players.map((p) => ({ ...p })) });
});

app.post("/api/rooms/:code/answer", requirePlayer, (req, res) => {
  const choice = Number(req.body.choice);
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return res.status(400).json({ error: "bad choice" });
  res.locals.player.score += choice === 0 ? 1 : 0;
  res.json({ ok: true });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: err.message, stack: err.stack });
});
