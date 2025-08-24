import React, { useState } from 'react';
import { User } from '../types';
import { ChevronDown, Plus } from 'lucide-react';

interface UserSelectorProps {
  users: User[];
  selectedUser: User | null;
  onUserSelect: (user: User) => void;
  onAddUser: (name: string) => void;
  isLoading?: boolean;
}

export function UserSelector({ 
  users, 
  selectedUser, 
  onUserSelect, 
  onAddUser, 
  isLoading = false 
}: UserSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (newUserName.trim()) {
      onAddUser(newUserName.trim());
      setNewUserName('');
      setShowAddForm(false);
    }
  };

  return (
    <div className="relative w-full max-w-md">
      {/* Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className="w-full bg-white border-2 border-gray-200 rounded-xl px-4 py-3 text-left 
                   hover:border-blue-300 focus:border-blue-500 focus:outline-none 
                   transition-all duration-200 shadow-sm hover:shadow-md
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="flex items-center justify-between">
          <span className={selectedUser ? 'text-gray-900' : 'text-gray-500'}>
            {selectedUser ? selectedUser.name : 'Select a user...'}
          </span>
          <ChevronDown 
            className={`w-5 h-5 text-gray-400 transition-transform duration-200 
                       ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl 
                        shadow-lg max-h-60 overflow-y-auto">
          <div className="p-2">
            {/* Add User Button */}
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center gap-2 px-3 py-2 text-blue-600 
                         hover:bg-blue-50 rounded-lg transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              Add New User
            </button>
            
            {/* User List */}
            {users.map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  onUserSelect(user);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors duration-200
                           hover:bg-gray-100 ${
                             selectedUser?.id === user.id 
                               ? 'bg-blue-50 text-blue-600' 
                               : 'text-gray-900'
                           }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{user.name}</span>
                  <span className="text-sm text-gray-500">
                    {user.totalPoints} pts
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add User Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New User</h3>
            <form onSubmit={handleAddUser}>
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Enter user name..."
                className="w-full border-2 border-gray-200 rounded-lg px-3 py-2 
                           focus:border-blue-500 focus:outline-none transition-colors"
                autoFocus
              />
              <div className="flex gap-2 mt-4">
                <button
                  type="submit"
                  disabled={!newUserName.trim()}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg 
                             hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  Add User
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewUserName('');
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg 
                             hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}