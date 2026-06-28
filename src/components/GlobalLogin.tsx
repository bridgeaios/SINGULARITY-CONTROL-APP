import React, { useState } from "react";
import { UserProfile } from "../types";
import { PRESET_USERS } from "./GovernanceSecurity";
import { auth, googleProvider } from "../utils/firebase";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

interface GlobalLoginProps {
  onLogin: (profile: UserProfile) => void;
}

export default function GlobalLogin({ onLogin }: GlobalLoginProps) {
  const [tab, setTab] = useState<"register" | "login">("register");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Notify backend to initialize ledger / anchor event
      const endpoint = "/api/auth/login";
      const token = await user.getIdToken();

      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          name: user.displayName,
          isGoogle: true,
          token,
        }),
      });

      const data = await r.json();
      if (data.token) localStorage.setItem("bridge_token", data.token);

      onLogin({
        id: user.uid,
        name: user.displayName || "System Admin",
        email: user.email || "admin@sovereign-node.local",
        role: user.email === "ryanpcowan@gmail.com" ? "Superadmin" : "Viewer",
        avatarUrl: null,
      });
    } catch (err: any) {
      alert(`Google Login Failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;

    try {
      setIsLoading(true);
      let userCredential;

      if (tab === "register") {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
      } else {
        userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
      }

      const user = userCredential.user;
      const endpoint =
        tab === "register" ? "/api/auth/register" : "/api/auth/login";
      const token = await user.getIdToken();

      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, token }),
      });

      const data = await r.json();
      if (!r.ok) {
        alert(data.error || "Authentication Failed");
        return;
      }

      if (data.token) {
        localStorage.setItem("bridge_token", data.token);
      }

      onLogin({
        id: user.uid,
        name: name || user.displayName || "System Admin",
        email: user.email || email,
        role: email === "ryanpcowan@gmail.com" ? "Superadmin" : "Viewer",
        avatarUrl: null,
      });
    } catch (err: any) {
      alert(`Authentication Failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050608] flex flex-col items-center justify-center p-4 relative overflow-hidden w-full font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent_50%)] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 flex-1 flex flex-col justify-center">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white tracking-widest uppercase mb-1">
            BRIDGE AI
          </h1>
          <p className="text-emerald-400 font-mono tracking-widest uppercase text-[10px]">
            Sovereign OS Access Portal
          </p>
        </div>

        <div className="bg-[#0b0c10]/80 border border-white/10 rounded-2xl backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="flex border-b border-white/10">
            <button
              onClick={() => setTab("register")}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer ${tab === "register" ? "text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/5" : "text-gray-500 hover:bg-white/5 hover:text-gray-300"}`}
            >
              REGISTER
            </button>
            <button
              onClick={() => setTab("login")}
              className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer ${tab === "login" ? "text-emerald-400 border-b-2 border-emerald-500 bg-emerald-500/5" : "text-gray-500 hover:bg-white/5 hover:text-gray-300"}`}
            >
              LOGIN
            </button>
          </div>

          <div className="p-6">
            <button
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-black py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors shadow-lg cursor-pointer mb-6"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              {tab === "register"
                ? "Continue with Google"
                : "Sign in with Google"}
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-white/10"></div>
              <div className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                {tab === "register" ? "Sovereign Direct" : "Federated Login"}
              </div>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === "register" && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                    Full Identity
                  </label>
                  <input
                    name="name"
                    type="text"
                    placeholder="Ryan Paul Cowan"
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="ryanpcowan@gmail.com"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">
                  Access Key {tab === "register" ? "(Password)" : ""}
                </label>
                <input
                  name="password"
                  type="password"
                  placeholder="••••••••••"
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] cursor-pointer mt-2"
              >
                {tab === "register" ? "Initialize Ledger" : "Validate & Access"}
              </button>
            </form>
          </div>

          <div className="bg-black/40 p-4 border-t border-white/5 flex items-center justify-between">
            <div className="flex gap-4">
              <span className="flex items-center gap-2 text-[9px] text-emerald-400 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>{" "}
                OIDC Active
              </span>
              <span className="flex items-center gap-2 text-[9px] text-cyan-400 font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>{" "}
                zkEVM Linked
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center pb-8">
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-[0.2em]">
            BRIDGE AI OS v2.6.4-beta • HOME
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-4">
            <a
              href="/auth-dashboard.html"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-gray-400 hover:text-emerald-400 transition-colors tracking-widest uppercase border border-white/10 px-4 py-2 rounded-lg bg-black/30"
            >
              Auth Dashboard
            </a>
            <a
              href="/onboarding.html"
              target="_blank"
              rel="noreferrer"
              className="text-[10px] text-gray-400 hover:text-emerald-400 transition-colors tracking-widest uppercase border border-white/10 px-4 py-2 rounded-lg bg-black/30"
            >
              Node Initialization Vector
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
