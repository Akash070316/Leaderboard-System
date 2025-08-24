export interface User {
  id: string;
  name: string;
  totalPoints: number;
  rank: number;
}

export interface HistoryEntry {
  id: string;
  userId: string;
  userName: string;
  pointsEarned: number;
  timestamp: string;
}

export interface ClaimResponse {
  user: User;
  pointsEarned: number;
  newRank: number;
}