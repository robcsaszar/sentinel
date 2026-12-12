import type { NextFunction, Request, Response } from "express";
import { findBidderByToken, rooms } from "./store.js";

export function requireBidder(req: Request, res: Response, next: NextFunction) {
  const room = rooms.get(req.params.code);
  const token = req.header("authorization")?.replace(/^Bearer /, "") ?? "";
  const bidder = room && findBidderByToken(room, token);
  if (!bidder) return res.status(401).json({ error: "unauthorized" });
  res.locals.bidder = bidder;
  res.locals.room = room;
  next();
}
