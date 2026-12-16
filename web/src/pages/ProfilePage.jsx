// The "/profile" page: loads the logged-in customer's info from
// GET /api/users/me and shows it. App.jsx wraps this page in RequireLogin, so
// only logged-in customers ever see it.
// It loads its own copy instead of using useAuth().user, because the edit
// form (#25) will need a copy it can change and then save.

import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ProfileForm from "../components/ProfileForm.jsx";
import EmailForm from "../components/EmailForm.jsx";
import PasswordForm from "../components/PasswordForm.jsx";
import FormMessage from "../components/FormMessage.jsx";
import OrderHistory from "../components/OrderHistory.jsx";
import { usePageTitle } from "../usePageTitle.js";

// Phone and address are optional, so new accounts don't have them yet.
function NotAdded() {
  return <span className="text-stone-500">Not added yet</span>;
}

export default function ProfilePage() {
  usePageTitle("Your profile");
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // true while the edit form is showing instead of the info card.
  const [editing, setEditing] = useState(false);
  // true while the change-email form is open.
  const [changingEmail, setChangingEmail] = useState(false);
  // true while the change-password form is open.
  const [changingPassword, setChangingPassword] = useState(false);
  // success message shown after a save. Cleared when any form opens.
  const [notice, setNotice] = useState("");

  // Runs once when the page opens.
  useEffect(() => {
    apiGet("/api/users/me")
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // The form saved: show the server's updated copy and close the form.
  function handleSaved(updated) {
    setProfile(updated);
    setEditing(false);
    setNotice("Your profile was saved.");
  }

  // The email changed: show the updated copy and close the form.
  function handleEmailSaved(updated) {
    setProfile(updated);
    setChangingEmail(false);
    setNotice("Your email was changed. Use it next time you log in.");
  }

  // The password changed: nothing on the page to update, just close the form.
  function handlePasswordSaved() {
    setChangingPassword(false);
    setNotice("Your password was changed.");
  }

  if (loading) return <LoadingMessage text="Loading your profile..." />;
  if (error) return <ErrorMessage what="your profile" detail={error} />;

  // "Springfield, IL 62701", skipping any parts that are empty.
  // filter(Boolean) drops null and "" values before joining.
  const cityLine = [
    profile.city,
    [profile.state, profile.zip].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  const hasAddress = profile.street || cityLine;

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Profile</h1>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setEditing(true);
            }}
            className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
          >
            Edit
          </button>
        )}
      </div>

      <FormMessage kind="success" className="mb-4">
        {notice}
      </FormMessage>

      {editing ? (
        <ProfileForm
          profile={profile}
          onSaved={handleSaved}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <dl className="space-y-4 rounded-lg border border-stone-200 p-6">
          <div>
            <dt className="text-sm text-stone-500">Name</dt>
            <dd>
              {profile.firstName} {profile.lastName}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-stone-500">Email</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-stone-500">Phone</dt>
            <dd>{profile.phone || <NotAdded />}</dd>
          </div>
          <div>
            <dt className="text-sm text-stone-500">Address</dt>
            <dd>
              {hasAddress ? (
                <>
                  {profile.street && <div>{profile.street}</div>}
                  {cityLine && <div>{cityLine}</div>}
                </>
              ) : (
                <NotAdded />
              )}
            </dd>
          </div>
        </dl>
      )}

      {/* Changing the login email needs the current password, so it gets
          its own form instead of being part of Edit. */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">Login email</h2>
        {changingEmail ? (
          <EmailForm
            currentEmail={profile.email}
            onSaved={handleEmailSaved}
            onCancel={() => setChangingEmail(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setChangingEmail(true);
            }}
            className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
          >
            Change email
          </button>
        )}
      </section>
      {/* Also needs the current password, so it's separate from Edit too. */}
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">Password</h2>
        {changingPassword ? (
          <PasswordForm
            onSaved={handlePasswordSaved}
            onCancel={() => setChangingPassword(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setChangingPassword(true);
            }}
            className="rounded border border-stone-300 px-4 py-2 hover:bg-stone-50"
          >
            Change password
          </button>
        )}
      </section>

      <OrderHistory />
    </div>
  );
}
