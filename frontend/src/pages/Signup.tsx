import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (username.trim().length < 3) {
      setError("Username must contain at least 3 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await axios.post(
        "http://localhost:3000/api/v1/signup",
        { username: username.trim(), password }
      );
      setSuccess("Account created successfully.");
      window.setTimeout(() => navigate("/signin"), 700);
    } catch {
      setError("Could not create the account. The username may already exist.");
    }
  }

  return (
    <main className="auth-shell min-h-screen bg-[#080b16] text-slate-100 lg:grid lg:grid-cols-[560px_minmax(0,1fr)]">
      <section className="hidden min-h-screen overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#11172c] via-[#0d1222] to-[#080b16] p-12 lg:flex lg:flex-col lg:justify-between">
        <Link to="/signin" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold text-white shadow-lg shadow-violet-950/40">B</span>
          <span className="text-lg font-semibold tracking-wide text-white">Brainly</span>
        </Link>

        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Build your second brain</p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight tracking-tight text-white">Turn everything you learn into a library.</h1>
          <p className="mt-5 text-lg leading-8 text-slate-400">Create an account to save links, organize useful knowledge, and share your collection.</p>
        </div>

        <p className="text-sm text-slate-600">Private knowledge workspace</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/signin" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold text-white">B</span>
            <span className="text-lg font-semibold text-white">Brainly</span>
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Create account</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Start using Brainly</h1>
            <p className="mt-2 text-sm text-slate-400">Create your personal knowledge workspace.</p>
          </div>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {success && (
            <div role="status" className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.08] px-4 py-3 text-sm text-emerald-200">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <label className="block text-sm font-medium text-slate-300">
              Username
              <input
                type="text"
                required
                minLength={3}
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </label>

            <label className="block text-sm font-medium text-slate-300">
              Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </label>

            <label className="block text-sm font-medium text-slate-300">
              Confirm password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat your password"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </label>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:from-violet-500 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              Create account
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link to="/signin" className="font-medium text-violet-300 hover:text-violet-200">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signup;
