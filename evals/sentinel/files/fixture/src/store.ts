export interface Player {
  id: string;
  nickname: string;
  score: number;
  token: string;
}

export interface Room {
  code: string;
  hostId: string;
  players: Player[];
}

export const rooms = new Map<string, Room>();

export function findPlayerByToken(room: Room, token: string): Player | undefined {
  return room.players.find((p) => p.token === token);
}
