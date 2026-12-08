// The "/profile" page: loads the logged-in customer's info from
// GET /api/users/me and shows it. App.jsx wraps this page in RequireLogin, so
// only logged-in customers ever see it.
// It loads its own copy instead of using useAuth().user, because the edit
// form (#25) will need a copy it can change and then save.

import { useEffect, useState } from "react";
import { apiGet } from "../api.js";
import LoadingMessage from "../components/LoadingMessage.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

// Phone and address are optional, so new accounts don't have them yet.
function NotAdded() {
  return <span className="text-stone-400">Not added yet</span>;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs once when the page opens.
  useEffect(() => {
    apiGet("/api/users/me")
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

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
      <h1 className="mb-4 text-3xl font-bold">My Profile</h1>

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

      {/* TODO (Phase 3): edit form for name, phone, address (#25). */}
      {/* TODO (Phase 5): order history (#42). */}
    </div>
  );
}
