// Shared message box for forms.
// kind="error"   → red, role="alert" (screen readers read it out right away).
// kind="success" → green, role="status" (read out politely, without interrupting).
// Callers can just write <FormMessage>{error}</FormMessage> without an
// {error && ...} check: with no text, only an empty wrapper is drawn.
//
// The wrapper with the role is always there, even when empty (#57). Many
// screen readers only announce text that appears inside a live region that
// already existed; a region that arrives together with its text is often
// skipped. So the role stays put and only the visible box comes and goes.
// className (spacing like "mt-4") only applies while a message shows.

const STYLES = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-green-200 bg-green-50 text-green-800",
};

export default function FormMessage({
  kind = "error",
  className = "",
  children,
}) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={children ? className : undefined}
    >
      {children && (
        <p className={`rounded border p-3 text-sm ${STYLES[kind]}`}>
          {children}
        </p>
      )}
    </div>
  );
}
