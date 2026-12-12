export interface Bidder {
  id: string;
  nickname: string;
  bids: number;
  token: string;
}

export interface Room {
  code: string;
  hostId: string;
  bidders: Bidder[];
}

export const rooms = new Map<string, Room>();

export function findBidderByToken(room: Room, token: string): Bidder | undefined {
  return room.bidders.find((b) => b.token === token);
}
