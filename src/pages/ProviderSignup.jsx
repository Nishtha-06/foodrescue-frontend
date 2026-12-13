import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/apiConfig";

const field = "mt-1 w-full rounded-xl border border-[#c9d8d4] bg-white px-4 py-3 text-[#131b2e] outline-none focus:border-[#008378] focus:ring-2 focus:ring-[#008378]/15";
const inputs = [["Business / provider name", "text"], ["Owner name", "text"], ["Email", "email"], ["Phone", "tel"], ["Address", "text"]];
const types = ["Restaurant", "Cafe", "Bakery", "College Canteen", "Hostel/Mess", "Grocery Store", "Hotel", "Other"];

export default function ProviderSignup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ businessName: "", ownerName: "", email: "", phone: "", address: "", password: "", confirmPassword: "", category: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setSuccess("");
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signup/provider"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.ownerName,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          location: formData.address,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("Unable to read the server response. Please try again.");
      }

      if (!response.ok) {
        const message = response.status === 409
          ? (data.message || "An account with this email already exists. Please log in.")
          : (data.message || "Provider signup failed. Please check your details and try again.");
        throw new Error(message);
      }

      setSuccess(data.message || "Provider account created successfully. Redirecting to login...");
      window.setTimeout(() => navigate("/login/provider"), 1500);
    } catch (signupError) {
      setError(signupError.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return <main className="flex min-h-screen items-center justify-center bg-[#faf8ff] px-5 py-10 text-[#131b2e]"><section className="w-full max-w-2xl rounded-3xl border border-[#e4e9e7] bg-white p-7 shadow-sm md:p-9"><Link to="/" className="font-headline text-2xl font-bold text-[#00685f]">FoodRescue</Link><h1 className="mt-7 font-headline text-3xl font-bold">Join as a provider</h1><p className="mt-2 text-[#53615e]">Share surplus listings with people nearby.</p><form className="mt-6" onSubmit={handleSubmit}><div className="grid gap-4 sm:grid-cols-2">{inputs.map(([label, type], index) => {
    const names = ["businessName", "ownerName", "email", "phone", "address"];
    return <label key={label} className="block text-sm font-semibold">{label}<input className={field} type={type} name={names[index]} value={formData[names[index]]} onChange={handleChange} autoComplete={names[index] === "email" ? "email" : undefined} required /></label>;
  })}<label className="block text-sm font-semibold">Provider type / category<select className={field} name="category" value={formData.category} onChange={handleChange} required><option value="" disabled>Select a category</option>{types.map(type => <option key={type}>{type}</option>)}</select></label><label className="block text-sm font-semibold">Password<input className={field} type="password" name="password" value={formData.password} onChange={handleChange} autoComplete="new-password" minLength={6} required /></label><label className="block text-sm font-semibold">Confirm password<input className={field} type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} autoComplete="new-password" minLength={6} required /></label></div><label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-[#53615e]"><input className="mt-1 accent-[#008378]" type="checkbox" required/><span>I agree to the <Link to="/about" className="font-semibold text-[#00685f] underline">FoodRescue terms</Link>.</span></label><button disabled={loading} className="mt-6 w-full rounded-full bg-[#008378] px-5 py-3.5 font-bold text-white hover:bg-[#00685f] disabled:cursor-not-allowed disabled:opacity-70" type="submit">{loading ? "Creating account..." : "Create provider account"}</button></form>{error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{success && <p role="status" className="mt-4 rounded-xl bg-[#e5f6f2] p-3 text-sm text-[#00685f]">{success}</p>}  <p className="mt-6 border-t border-[#eaedff] pt-5 text-center text-sm text-[#53615e]">Already registered? <Link to="/login/provider" className="font-bold text-[#00685f]">Login</Link></p></section></main>;
}
