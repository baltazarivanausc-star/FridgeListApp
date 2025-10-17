import { useState } from 'react';
import { Mail, Lock, Apple } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface LoginScreenProps {
  onLogin: (name: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Extract name from email (simple demo logic)
    const name = email.split('@')[0] || 'Friend';
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1);
    onLogin(capitalizedName);
  };

  return (
    <div className="h-full bg-gradient-to-br from-cyan-400 via-blue-400 to-purple-500 flex flex-col items-center justify-center px-8 pt-12">
      {/* Logo/Icon Area */}
      <div className="mb-8 animate-bounce">
        <div className="w-32 h-32 bg-white rounded-3xl shadow-xl flex items-center justify-center">
          <div className="text-6xl">🧊</div>
        </div>
      </div>

      <h1 className="text-white text-4xl mb-2">FridgeList</h1>
      <p className="text-white/80 mb-8">Keep your fridge organized!</p>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-12 h-14 rounded-2xl bg-white/95 border-none shadow-lg"
            required
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pl-12 h-14 rounded-2xl bg-white/95 border-none shadow-lg"
            required
          />
        </div>

        <Button
          type="submit"
          className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-xl"
        >
          Sign In
        </Button>
      </form>

      {/* Divider */}
      <div className="flex items-center w-full my-6">
        <div className="flex-1 border-t border-white/30"></div>
        <span className="px-4 text-white/70 text-sm">or continue with</span>
        <div className="flex-1 border-t border-white/30"></div>
      </div>

      {/* Social Login */}
      <div className="flex gap-4 w-full">
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-14 rounded-2xl bg-white/95 border-none shadow-lg"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 h-14 rounded-2xl bg-white/95 border-none shadow-lg"
        >
          <Apple className="w-5 h-5 mr-2" />
          Apple
        </Button>
      </div>

      <p className="mt-8 text-white/70 text-sm">
        Don't have an account?{' '}
        <button className="text-white underline">Sign Up</button>
      </p>
    </div>
  );
}
