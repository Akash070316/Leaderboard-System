import { User, HistoryEntry, ClaimResponse } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || 'Request failed');
    }

    return response.json();
  }

  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  async addUser(name: string): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async claimPoints(userId: string): Promise<ClaimResponse> {
    return this.request<ClaimResponse>('/claim-points', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  async getHistory(): Promise<HistoryEntry[]> {
    return this.request<HistoryEntry[]>('/history');
  }

  async getLeaderboard(): Promise<User[]> {
    return this.request<User[]>('/leaderboard');
  }
}

export const apiService = new ApiService();