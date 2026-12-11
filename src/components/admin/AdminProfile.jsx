import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import { inputClass, Message, PageHeading, Panel, primaryButton } from "./AdminUI";

const profileFields = [
  ["name", "Full name", "text"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["location", "Location", "text"],
];

export default function AdminProfile({ onProfileChange }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [profileNotice, setProfileNotice] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  useEffect(() => {
    let active = true;
    adminApi("/profile")
      .then((result) => {
        if (active) setProfile(result.profile);
      })
      .catch((error) => {
        if (active) setProfileError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    if (!profile || savingProfile) return;
    setSavingProfile(true);
    setProfileError("");
    setProfileNotice("");
    try {
      const result = await adminApi("/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          location: profile.location,
        }),
      });
      setProfile(result.profile);
      onProfileChange?.(result.profile);
      setProfileNotice(result.message);
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    if (savingPassword) return;
    setPasswordError("");
    setPasswordNotice("");
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      const result = await adminApi("/profile/password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      setPasswordNotice(result.message);
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeading eyebrow="Administrator account" title="Profile and security" description="Update contact details and change your administrator password." />
      {loading ? <Panel><p className="text-sm text-[#3d4947]">Loading profile…</p></Panel> : profile ? (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <Panel title="Profile details" description="These details are kept on your administrator account.">
            <Message error>{profileError}</Message>
            <Message>{profileNotice}</Message>
            <form onSubmit={saveProfile} className="mt-4 space-y-4">
              {profileFields.map(([name, label, type]) => (
                <label key={name} className="block text-xs font-bold text-[#3d4947]">{label}
                  <input type={type} required value={profile[name] || ""} onChange={(event) => setProfile({ ...profile, [name]: event.target.value })} className={`${inputClass} mt-1.5 font-normal`} />
                </label>
              ))}
              <button type="submit" disabled={savingProfile} className={primaryButton}>{savingProfile ? "Saving…" : "Save profile"}</button>
            </form>
          </Panel>
          <Panel title="Change password" description="Use a unique password with at least 12 characters.">
            <Message error>{passwordError}</Message>
            <Message>{passwordNotice}</Message>
            <form onSubmit={savePassword} className="mt-4 space-y-4">
              <label className="block text-xs font-bold text-[#3d4947]">Current password
                <input type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} className={`${inputClass} mt-1.5 font-normal`} />
              </label>
              <label className="block text-xs font-bold text-[#3d4947]">New password
                <input type="password" autoComplete="new-password" minLength={12} required value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} className={`${inputClass} mt-1.5 font-normal`} />
              </label>
              <label className="block text-xs font-bold text-[#3d4947]">Confirm new password
                <input type="password" autoComplete="new-password" minLength={12} required value={passwords.confirmPassword} onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })} className={`${inputClass} mt-1.5 font-normal`} />
              </label>
              <button type="submit" disabled={savingPassword} className={primaryButton}>{savingPassword ? "Updating…" : "Update password"}</button>
            </form>
          </Panel>
        </div>
      ) : <Panel><Message error>{profileError || "Profile unavailable."}</Message></Panel>}
    </div>
  );
}
