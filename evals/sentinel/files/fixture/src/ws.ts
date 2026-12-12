import type { WebSocketServer } from "ws";
import type { Room } from "./store.js";

export function broadcastRoom(wss: WebSocketServer, room: Room) {
  const message = JSON.stringify({ type: "room", code: room.code, players: room.players });
  for (const client of wss.clients) client.send(message);
}
