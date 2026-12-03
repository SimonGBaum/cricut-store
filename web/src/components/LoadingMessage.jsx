// Shared "loading" message: centered gray text that gently pulses.
// Used by HomePage, SearchPage, and ProductPage while data is on its way.

export default function LoadingMessage({ text = "Loading..." }) {
  return (
    <p role="status" className="animate-pulse py-12 text-center text-stone-500">
      {text}
    </p>
  );
}
