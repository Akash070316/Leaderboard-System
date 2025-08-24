import React, { useState, useEffect, useCallback } from 'react';
import { User, HistoryEntry } from './types';
import { apiService } from './services/api';
import { UserSelector } from './components/UserSelector';
import { ClaimButton } from './components/ClaimButton';
import { Leaderboard } from './components/Leaderboard';
import { PointsHistory } from './components/PointsHistory';
import { NotificationToast } from './components/NotificationToast';
import { Trophy, Users, Activity } from 'lucide-react';

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    points?: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from API
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [usersData, historyData] = await Promise.all([
        apiService.getLeaderboard(),
        apiService.getHistory()
      ]);
      setUsers(usersData);
      setHistory(historyData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial data fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every 5 seconds for real-time updates
  useEffect(() => {
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Handle user selection
  const handleUserSelect = (user: User) => {
    setSelectedUser(user);
  };

  // Handle adding new user
  const handleAddUser = async (name: string) => {
    try {
      setIsLoading(true);
      await apiService.addUser(name);
      await fetchData(); // Refresh data
      setNotification({ message: `User "${name}" added successfully!` });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add user');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle claiming points
  const handleClaimPoints = async () => {
    if (!selectedUser) return;

    try {
      setIsLoading(true);
      const result = await apiService.claimPoints(selectedUser.id);
      
      // Update local state immediately for better UX
      setUsers(prevUsers => 
        prevUsers.map(user => 
          user.id === selectedUser.id 
            ? { ...user, totalPoints: result.user.totalPoints, rank: result.newRank }
            : user
        ).sort((a, b) => b.totalPoints - a.totalPoints)
          .map((user, index) => ({ ...user, rank: index + 1 }))
      );

      // Update selected user
      setSelectedUser(result.user);

      // Show notification
      setNotification({
        message: `${result.user.name} claimed points!`,
        points: result.pointsEarned
      });

      // Refresh data to ensure consistency
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to claim points');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              Leaderboard System
            </h1>
          </div>
          <p className="mt-2 text-gray-600">
            Select a user, claim random points, and watch the rankings update in real-time!
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 
                          px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Controls Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            Claim Points
          </h2>
          
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
            <div className="flex-1 w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select User
              </label>
              <UserSelector
                users={users}
                selectedUser={selectedUser}
                onUserSelect={handleUserSelect}
                onAddUser={handleAddUser}
                isLoading={isLoading}
              />
            </div>
            
            <ClaimButton
              disabled={!selectedUser}
              onClaim={handleClaimPoints}
              isLoading={isLoading}
            />
          </div>
          
          {selectedUser && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-blue-800">
                <span className="font-semibold">{selectedUser.name}</span> currently has{' '}
                <span className="font-bold">{selectedUser.totalPoints} points</span> and is ranked{' '}
                <span className="font-bold">#{selectedUser.rank}</span>
              </p>
            </div>
          )}
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <div>
            <Leaderboard users={users} isLoading={isLoading} />
          </div>

          {/* Points History */}
          <div>
            <PointsHistory history={history} isLoading={isLoading} />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{users.length}</div>
            <div className="text-gray-600">Total Users</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Activity className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{history.length}</div>
            <div className="text-gray-600">Total Claims</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Trophy className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">
              {users.reduce((sum, user) => sum + user.totalPoints, 0)}
            </div>
            <div className="text-gray-600">Total Points</div>
          </div>
        </div>
      </main>

      {/* Notification Toast */}
      {notification && (
        <NotificationToast
          message={notification.message}
          points={notification.points}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
}

export default App;