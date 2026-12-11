import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicPageLayout from "../components/PublicPageLayout";

const field = "mt-1 w-full rounded-xl border border-[#c9d8d4] bg-white px-4 py-3 text-[#131b2e] outline-none focus:border-[#008378] focus:ring-2 focus:ring-[#008378]/15";
const roleDetails = {
  USER: { title: "User login", destination: "/discover", signup: "/signup", signupLabel: "Sign up" },
  PROVIDER: { title: "Provider login", destination: "/provider", signup: "/provider/signup", signupLabel: "Provider signup" },
  ADMIN: { title: "Admin login", destination: "/admin", signup: null, signupLabel: null },
};

export default function Login({ role = "USER" }) {
  const navigate = useNavigate();
  const details = roleDetails[role];
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("Unable to connect to the server. Please try again.");
      }

      if (!response.ok || !data.success || !data.token || !data.user) {
        setError(data.message || "Login failed. Please check your details and try again.");
        return;
      }

      if (data.user.role !== role) {
        const accountRole = roleDetails[data.user.role]?.title.toLowerCase() || "another role";
        setError(`This account is registered for ${accountRole}. Choose the matching role to log in.`);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate(roleDetails[data.user.role].destination);
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <PublicPageLayout><div className="flex justify-center px-5 py-12 sm:py-16"><section className="w-full max-w-md rounded-3xl border border-[#e4e9e7] bg-white p-7 shadow-sm md:p-9"><Link to="/" className="font-headline text-2xl font-bold text-[#00685f]">FoodRescue</Link><h1 className="mt-8 font-headline text-3xl font-bold">{details.title}</h1><p className="mt-2 text-[#53615e]">Sign in to continue to your FoodRescue {role.toLowerCase()} account.</p><Link to="/login" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#00685f] hover:underline"><span aria-hidden="true">←</span> Back to role selection</Link><form className="mt-7 space-y-5" onSubmit={handleSubmit}><label className="block text-sm font-semibold">Email<input className={field} type="email" name="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label className="block text-sm font-semibold">Password<span className="relative mt-1 block"><input className={`${field} pr-16`} type={visible ? "text" : "password"} name="password" autoComplete="current-password" required placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-3 my-auto text-xs font-bold text-[#00685f]">{visible ? "Hide" : "Show"}</button></span></label><div className="-mt-2 text-right"><button type="button" onClick={() => setMessage("Password recovery will be available when accounts are connected.")} className="text-sm font-semibold text-[#00685f] hover:underline">Forgot password?</button></div><button className="w-full rounded-full bg-[#008378] px-5 py-3.5 font-bold text-white transition-colors hover:bg-[#00685f] disabled:cursor-not-allowed disabled:opacity-70" type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button></form>{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message && <p role="status" className="mt-4 rounded-xl bg-[#e5f6f2] p-3 text-sm text-[#00685f]">{message}</p>}{details.signup && <p className="mt-7 border-t border-[#eaedff] pt-5 text-center text-sm text-[#53615e]">{role === "PROVIDER" ? "New to FoodRescue?" : "New to FoodRescue?"} <Link to={details.signup} className="font-bold text-[#00685f]">{details.signupLabel}</Link></p>}</section></div></PublicPageLayout>;
}
