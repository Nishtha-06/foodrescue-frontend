import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicPageLayout from "../components/PublicPageLayout";
import { apiUrl } from "../services/apiConfig";

const field = "mt-1 w-full rounded-xl border border-[#c9d8d4] bg-white px-4 py-3 text-[#131b2e] outline-none focus:border-[#008378] focus:ring-2 focus:ring-[#008378]/15";
const fields = [
  ["Full name", "name", "text", "name"],
  ["Email", "email", "email", "email"],
  ["Phone", "phone", "tel", "tel"],
  ["Location", "location", "text", "address-level2"],
];

export default function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", location: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signup"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Signup failed. Please check your details and try again.");
      setSuccess("Account created successfully. Redirecting to login...");
      window.setTimeout(() => navigate("/login/user"), 1500);
    } catch (signupError) {
      setError(signupError.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <PublicPageLayout><div className="flex justify-center px-5 py-10 sm:py-14"><section className="w-full max-w-2xl rounded-3xl border border-[#e4e9e7] bg-white p-7 shadow-sm md:p-9"><Link to="/" className="font-headline text-2xl font-bold text-[#00685f]">FoodRescue</Link><h1 className="mt-7 font-headline text-3xl font-bold">Create your account</h1><p className="mt-2 text-[#53615e]">Join FoodRescue and help rescue surplus food.</p><form className="mt-6" onSubmit={handleSubmit}><div className="grid gap-4 sm:grid-cols-2">{fields.map(([label, name, type, autoComplete]) => <label key={name} className="block text-sm font-semibold">{label}<input className={field} type={type} name={name} autoComplete={autoComplete} required value={formData[name]} onChange={(event) => setFormData((current) => ({ ...current, [name]: event.target.value }))} placeholder={name === "location" ? "e.g. Anand" : undefined} /></label>)}<label className="block text-sm font-semibold">Password<input className={field} type="password" name="password" autoComplete="new-password" minLength={8} required value={formData.password} onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))} placeholder="Create a password" /></label></div><button disabled={loading} className="mt-6 w-full rounded-full bg-[#008378] px-5 py-3.5 font-bold text-white transition-colors hover:bg-[#00685f] disabled:cursor-not-allowed disabled:opacity-70" type="submit">{loading ? "Creating account..." : "Create account"}</button></form>{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{success && <p role="status" className="mt-4 rounded-xl bg-[#e5f6f2] p-3 text-sm text-[#00685f]">{success}</p>}<p className="mt-6 border-t border-[#eaedff] pt-5 text-center text-sm text-[#53615e]">Already have an account? <Link to="/login/user" className="font-bold text-[#00685f]">Login</Link></p><p className="mt-3 text-center text-sm text-[#53615e]">Want to list surplus food? <Link to="/provider/signup" className="font-bold text-[#00685f]">Register as a provider</Link></p></section></div></PublicPageLayout>;
}
