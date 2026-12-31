import { useState } from "react";

import { Mail, Phone, User, X } from "lucide-react";

import { API_BASE_URL, getAuthHeaders } from "../../lib/api";
import Field from "../ui/Field";

function EditProfile({ user, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = ({ target }) =>
    setForm((current) => ({ ...current, [target.name]: target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: "PUT",
        headers: getAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          profileImage: user.profileImage || "",
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      onSaved(data.user);
    } catch (requestError) {
      setError(requestError.message || "Unable to update your profile.");
      setSaving(false);
    }
  };

  return (
    <div
      className="animate-fade fixed inset-0 z-[100] flex items-end justify-center bg-gray-950/50 sm:items-center"
      onClick={saving ? undefined : onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="animate-rise w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:rounded-3xl dark:bg-gray-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
            Edit profile
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-300"
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600 dark:bg-red-500/15 dark:text-red-300"
          >
            {error}
          </p>
        )}

        <Field label="Name" icon={User} name="name" value={form.name} onChange={handleChange} required />
        <Field label="Email" icon={Mail} type="email" name="email" value={form.email} onChange={handleChange} required />
        <Field label="Phone" icon={Phone} type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Optional" />

        <button
          type="submit"
          disabled={saving}
          className="h-12 w-full rounded-xl bg-blue-600 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}

export default EditProfile;
