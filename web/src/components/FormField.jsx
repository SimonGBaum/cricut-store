// One labeled text box for forms: a <label>, its <input>, and an optional
// hint line underneath. Used by LoginPage and RegisterPage, and later by the
// profile (Phase 3) and checkout (Phase 5) forms.
//
// `id` ties the label to the input, so clicking the label focuses the box and
// screen readers read the label out. Every other prop (type, value, onChange,
// autoComplete, name...) is collected into `inputProps` and passed straight
// on to the <input>.

export default function FormField({ id, label, hint, ...inputProps }) {
  // The hint gets its own id so the input can point at it with
  // aria-describedby. Screen readers then read the hint after the label.
  const hintId = hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-stone-700"
      >
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hintId}
        className="w-full rounded border border-stone-300 px-3 py-2"
        {...inputProps}
      />
      {hint && (
        <p id={hintId} className="mt-1 text-xs text-stone-500">
          {hint}
        </p>
      )}
    </div>
  );
}
