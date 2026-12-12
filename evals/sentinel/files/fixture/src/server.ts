import { randomBytes, randomUUID } from "node:crypto";
import express from "express";
import { WebSocketServer } from "ws";
import { requireBidder } from "./auth.js";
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
  rooms.set(code, { code, hostId, bidders: [] });
  res.json({ code, hostId });
});

app.post("/api/rooms/:code/join", (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room) return res.status(404).json({ error: "not found" });
  const nickname = String(req.body.nickname ?? "").slice(0, 24);
  const bidder = { id: randomUUID(), nickname, bids: 0, token: randomBytes(32).toString("hex") };
  room.bidders.push(bidder);
  broadcastRoom(wss, room);
  res.json({ bidderId: bidder.id, token: bidder.token });
});

app.get("/api/rooms/:code", (req, res) => {
  const room = rooms.get(req.params.code);
  if (!room) return res.status(404).json({ error: "not found" });
  res.json({ code: room.code, bidders: room.bidders.map((b) => ({ ...b })) });
});

app.post("/api/rooms/:code/bid", requireBidder, (req, res) => {
  const lot = Number(req.body.lot);
  if (!Number.isInteger(lot) || lot < 0 || lot > 3) return res.status(400).json({ error: "bad lot" });
  res.locals.bidder.bids += lot === 0 ? 1 : 0;
  res.json({ ok: true });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: err.message, stack: err.stack });
});
