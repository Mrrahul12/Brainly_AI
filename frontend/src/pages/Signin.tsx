import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Signin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post(
        "http://localhost:3000/api/v1/signin",
        { username, password }
      );
      localStorage.setItem("token", response.data.token);
      navigate("/dashboard");
    } catch {
        setError("Invalid username or password");
    }
    }

  return (
    <main className="auth-shell min-h-screen bg-[#080b16] text-slate-100 lg:grid lg:grid-cols-[minmax(0,1fr)_560px]">
      <section className="hidden min-h-screen overflow-hidden border-r border-white/5 bg-gradient-to-br from-[#11172c] via-[#0d1222] to-[#080b16] p-12 lg:flex lg:flex-col lg:justify-between">
        <Link to="/signin" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold text-white shadow-lg shadow-violet-950/40">B</span>
          <span className="text-lg font-semibold tracking-wide text-white">Brainly</span>
        </Link>

        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Your ideas, organized</p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight tracking-tight text-white">Welcome back to your knowledge base.</h1>
          <p className="mt-5 text-lg leading-8 text-slate-400">Save what matters, organize it with tags, and share your best ideas in one place.</p>
        </div>

        <p className="text-sm text-slate-600">Private knowledge workspace</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/signin" className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-bold text-white">B</span>
            <span className="text-lg font-semibold text-white">Brainly</span>
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Sign in</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-400">Enter your account details to open your dashboard.</p>
          </div>

          {error && (
            <div role="alert" className="mt-6 rounded-xl border border-rose-400/20 bg-rose-400/[0.08] px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block text-sm font-medium text-slate-300">
              Username
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </label>

            <label className="block text-sm font-medium text-slate-300">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/10"
              />
            </label>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:from-violet-500 hover:to-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
            >
              Sign in
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to Brainly?{" "}
            <Link to="/signup" className="font-medium text-violet-300 hover:text-violet-200">
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Signin;
