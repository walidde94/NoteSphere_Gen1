import React from 'react';

const ProfileScreen = ({ user, onSignOut, setView }) => {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-text-primary mb-6">Profile</h2>
      <div className="bg-card border border-main rounded-lg p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold">
            {user.email.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary">Email</h3>
            <p className="text-text-secondary">{user.email}</p>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-text-primary mb-4 border-t border-main pt-6">Change Password</h3>
        <form className="space-y-4">
          <input
            type="password"
            placeholder="Current Password"
            disabled
            className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none transition-all cursor-not-allowed"
          />
          <input
            type="password"
            placeholder="New Password"
            disabled
            className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none transition-all cursor-not-allowed"
          />
          <button type="submit" disabled className="bg-gradient-to-r from-primary to-secondary text-white font-semibold py-2 px-4 rounded-md opacity-50 cursor-not-allowed">
            Save Changes
          </button>
        </form>
        <button onClick={onSignOut} className="mt-6 text-sm text-red-400 hover:text-red-300">
          Sign out
        </button>
      </div>
      <button onClick={() => setView('list')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors mt-8">
        &larr; Back to Notes
      </button>
    </div>
  );
};

export default ProfileScreen;
