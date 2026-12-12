import type { NextFunction, Request, Response } from "express";
import { findPlayerByToken, rooms } from "./store.js";

export function requirePlayer(req: Request, res: Response, next: NextFunction) {
  const room = rooms.get(req.params.code);
  const token = req.header("authorization")?.replace(/^Bearer /, "") ?? "";
  const player = room && findPlayerByToken(room, token);
  if (!player) return res.status(401).json({ error: "unauthorized" });
  res.locals.player = player;
  res.locals.room = room;
  next();
}
