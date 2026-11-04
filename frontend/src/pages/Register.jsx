import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!name.trim()) {
      errs.name = 'Please enter your name.';
    }

    if (!email.trim()) {
      errs.email = 'Please enter your email.';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errs.password = 'Please choose a password.';
    } else if (password.length < 8) {
      errs.password = 'Please choose a password with at least 8 characters.';
    }

    if (confirmPassword !== password) {
      errs.confirmPassword = "Those passwords don't match.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const res = await register(name, email, password);
      if (res && res.success === false) {
        setErrors({ form: res.error || 'Unable to create account — please try again.' });
      } else {
        navigate('/home', { replace: true });
      }
    } catch (err) {
      setErrors({ form: err.message || 'Unable to create account — please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold text-[var(--foreground)] tracking-tight">
          Begin your journey
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
          Create your private MindFul space.
        </p>
      </div>

      {errors.form && (
        <div className="p-3 rounded-lg bg-[var(--coral)]/15 border border-[var(--coral)]/30 text-xs text-[var(--foreground)]">
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name Field */}
        <div className="space-y-1">
          <label htmlFor="name" className="block text-xs font-medium text-[var(--muted-foreground)]">
            Full name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Krishna Shah"
            disabled={isSubmitting}
            className={`w-full bg-[var(--background)] border ${
              errors.name ? 'border-[var(--coral)]' : 'border-[var(--border)]'
            } rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors`}
          />
          {errors.name && (
            <p className="text-[11px] text-[var(--coral)] mt-0.5">{errors.name}</p>
          )}
        </div>

        {/* Email Field */}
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

        {/* Password Field */}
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
              placeholder="At least 8 characters"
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

        {/* Confirm Password Field */}
        <div className="space-y-1">
          <label htmlFor="confirmPassword" className="block text-xs font-medium text-[var(--muted-foreground)]">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            disabled={isSubmitting}
            className={`w-full bg-[var(--background)] border ${
              errors.confirmPassword ? 'border-[var(--coral)]' : 'border-[var(--border)]'
            } rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-[var(--foreground)] placeholder-[var(--muted-foreground)] focus:outline-none focus:border-[var(--primary)] transition-colors`}
          />
          {errors.confirmPassword && (
            <p className="text-[11px] text-[var(--coral)] mt-0.5">{errors.confirmPassword}</p>
          )}
        </div>

        {/* Privacy Note */}
        <div className="p-2.5 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg flex items-start gap-2 text-xs text-[var(--muted-foreground)]">
          <ShieldCheck className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
          <span>Your reflections are personal. MindFul is designed with privacy in mind.</span>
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
              Creating account...
            </span>
          ) : (
            'Create Account'
          )}
        </Button>
      </form>

      {/* Footer Link */}
      <div className="pt-4 border-t border-[var(--border)] text-center text-xs text-[var(--muted-foreground)]">
        Already have an account?{' '}
        <NavLink to="/login" className="text-[var(--primary)] font-semibold hover:underline">
          Sign in
        </NavLink>
      </div>
    </Card>
  );
}
