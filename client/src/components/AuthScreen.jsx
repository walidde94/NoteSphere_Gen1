import React, { useState } from 'react';

const AuthScreen = ({ onLogin, onSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password should be at least 6 characters.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      if (isSignUp) {
        await onSignUp(email, password);
      } else {
        await onLogin(email, password);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-background text-text-primary p-4">
      <div className="w-full max-w-sm p-8 space-y-6 bg-card backdrop-blur-xl border border-main rounded-2xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center text-text-primary tracking-wider">NoteSphere</h1>
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className="w-full bg-input rounded-lg px-4 py-2.5 text-sm border border-main focus:outline-none focus:ring-2 focus:ring-[var(--primary-grad-from)] transition-all"
          />
          {error && <p className="text-red-400 text-xs text-center">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-opacity"
          >
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setError('');
          }}
          className="text-xs text-center w-full text-blue-400 hover:underline"
        >
          {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
};

export default AuthScreen;
