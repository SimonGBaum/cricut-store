// Shared message box for forms.
// kind="error"   → red, role="alert" (screen readers read it out right away).
// kind="success" → green, role="status" (read out politely, without interrupting).
// Renders nothing when there's no text, so callers can just write
// <FormMessage>{error}</FormMessage> without an {error && ...} check.

const STYLES = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-green-200 bg-green-50 text-green-800",
};

export default function FormMessage({ kind = "error", className = "", children }) {
  if (!children) return null;

  return (
    <p
      role={kind === "error" ? "alert" : "status"}
      className={`rounded border p-3 text-sm ${STYLES[kind]} ${className}`}
    >
      {children}
    </p>
  );
}
