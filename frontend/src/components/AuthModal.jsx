import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { X, Mail, Lock, User, Phone, Sparkles } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const toast = useToast();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('guest');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (isLogin) {
      const res = await login(email, password);
      if (res.success) {
        toast.success(`Welcome back, ${res.user.name}!`);
        onClose();
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } else {
      if (!name.trim()) {
        setError('Please enter your full name.');
        setSubmitting(false);
        return;
      }
      const res = await register(name, email, password, role, phone);
      if (res.success) {
        toast.success(`Account created! Welcome to TravelNest, ${res.user.name}.`);
        onClose();
      } else {
        setError(res.error || 'Registration failed');
      }
    }
    setSubmitting(false);
  };

  const quickLogin = async (demoEmail) => {
    setError('');
    setSubmitting(true);
    const res = await login(demoEmail, 'password123');
    if (res.success) {
      toast.success(`Signed in as ${res.user.name} (${res.user.isHost ? 'Host' : 'Guest'})`);
      onClose();
    } else {
      setError(res.error || 'Demo sign-in failed');
    }
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-[1100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-neutral-100 transition text-neutral-600"
            aria-label="Close"
          >
            <X size={18} />
          </button>
          <h3 className="text-base font-bold text-neutral-900">
            {isLogin ? 'Log in to TravelNest' : 'Create your account'}
          </h3>
          <div className="w-8" />
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          <h2 className="text-xl font-bold text-neutral-900 mb-1">
            {isLogin ? 'Welcome back' : 'Start your next journey'}
          </h2>
          <p className="text-sm text-neutral-500 mb-5">
            {isLogin
              ? 'Sign in to book stays, write reviews, or manage your listings.'
              : 'Join TravelNest as a traveler or become a host anytime.'}
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>

            {!isLogin && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Phone (optional)</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-neutral-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Primary Role</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { value: 'guest', label: 'Traveler (Guest)' },
                      { value: 'host', label: 'Property Host' }
                    ].map((opt) => (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => setRole(opt.value)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                          role === opt.value
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-300 text-neutral-700 hover:border-neutral-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF385C] to-[#E61E4D] hover:brightness-105 text-white font-semibold text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Demo One-Click Sign-in */}
          {isLogin && (
            <div className="mt-5 pt-5 border-t border-neutral-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-500 mb-2.5">
                <Sparkles size={13} className="text-rose-500" />
                <span>Quick Demo Sign-In</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => quickLogin('guest@travelnest.com')}
                  className="px-3 py-2.5 rounded-xl border border-neutral-200 hover:border-neutral-400 text-xs font-semibold text-neutral-800 transition cursor-pointer"
                >
                  Guest Demo
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => quickLogin('host@travelnest.com')}
                  className="px-3 py-2.5 rounded-xl border border-neutral-200 hover:border-neutral-400 text-xs font-semibold text-neutral-800 transition cursor-pointer"
                >
                  Host Demo
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-sm text-neutral-600 mt-5">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="font-bold text-rose-600 hover:underline cursor-pointer"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
