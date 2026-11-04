import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Please enter your email.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Please enter your password.';
    } else if (password.length < 8) {
      errs.password = 'Please choose a password with at least 8 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const res = await login(email, password);
      if (res && res.success === false) {
        setErrors({ form: res.error || 'Unable to sign in — please check your details.' });
      } else {
        navigate('/home', { replace: true });
      }
    } catch (err) {
      setErrors({ form: err.message || 'Unable to sign in — please check your details.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold text-[var(--foreground)] tracking-tight">
          Welcome back
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
          Take a moment for yourself.
        </p>
      </div>

      {errors.form && (
        <div className="p-3 rounded-lg bg-[var(--coral)]/15 border border-[var(--coral)]/30 text-xs text-[var(--foreground)]">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Input */}
        <div className="space-y-1">
          <label htmlFor="email" className="block text-xs font-medium text-[var(--muted-foreground)]">
            Email address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="krishna@example.com"
            disabled={isSubmitting}
            className={`w-full bg-[var(--background)] border ${
              errors.email ? 'border-[var(--coral)]' : 'border-[var(--border)]'
            } rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors`}
          />
          {errors.email && (
            <p className="text-[11px] text-[var(--coral)] mt-0.5">{errors.email}</p>
          )}
        </div>

        {/* Password Input */}
        <div className="space-y-1">
          <label htmlFor="password" className="block text-xs font-medium text-[var(--muted-foreground)]">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isSubmitting}
              className={`w-full bg-[var(--background)] border ${
                errors.password ? 'border-[var(--coral)]' : 'border-[var(--border)]'
              } rounded-lg px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] hover:text-[var(--foreground)] p-1 rounded transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] text-[var(--coral)] mt-0.5">{errors.password}</p>
          )}
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="primary"
          className="w-full justify-center mt-2"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in...
            </span>
          ) : (
            'Sign In'
          )}
        </Button>
      </form>

      {/* Footer Links */}
      <div className="pt-4 border-t border-[var(--border)] space-y-2 text-center text-xs text-[var(--muted-foreground)]">
        <div>
          <button
            type="button"
            onClick={() => alert("Password reset prompt initialized.")}
            className="hover:text-[var(--foreground)] underline underline-offset-2 transition-colors cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <div>
          Don't have an account?{' '}
          <NavLink to="/register" className="text-[var(--primary)] font-semibold hover:underline">
            Create an account
          </NavLink>
        </div>
      </div>
    </Card>
  );
}
