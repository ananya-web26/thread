import { useState, type FormEvent } from "react";
import { changePassword, getApiErrorMessage } from "../api/auth";

interface ChangePasswordDialogProps {
  onClose: () => void;
}

export function ChangePasswordDialog({ onClose }: ChangePasswordDialogProps) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await changePassword(currentPassword, newPassword);
      form.reset();
      setSaved(true);
    } catch (submitError: unknown) {
      console.error("Could not change password:", submitError);
      setError(
        getApiErrorMessage(submitError, "Could not change your password. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        className="composer password-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="password-heading"
      >
        <div className="section-heading">
          <span className="section-icon" aria-hidden="true">⌑</span>
          <div>
            <h2 id="password-heading">Change password</h2>
            <p>Choose a new password for your account.</p>
          </div>
          <button
            className="close-composer"
            type="button"
            aria-label="Close password form"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        {saved ? (
          <div className="password-success" role="status">
            <p>Your password has been updated. You’re still signed in on this device.</p>
            <button type="button" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form className="note-form" onSubmit={handleSubmit}>
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            <label htmlFor="confirm-password">Confirm new password</label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={72}
              required
            />
            {error && <p className="form-error" role="alert">{error}</p>}
            <div className="form-footer">
              <span className="form-hint">At least 8 characters.</span>
              <button type="submit" disabled={saving}>
                {saving ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
