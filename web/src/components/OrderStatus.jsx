// The status part of an order's page (#43): the steps an order goes
// through, with the ones it has reached in rose, and a sentence saying what
// the current status means. The statuses come from README section 12:
// Received → In Progress → Ready → Shipped or Picked Up (or Cancelled).
// She changes them in Phase 6 (#52).

// What each status means for the customer. "Ready" depends on delivery.
function statusMessage(status, isShip) {
  if (status === "Received") {
    return "We have your order. We'll look it over, get in touch if we have any questions, and send you an invoice. Nothing has been charged yet.";
  }
  if (status === "In Progress") return "We're making your order now.";
  if (status === "Ready") {
    return isShip
      ? "Your order is made and will ship soon."
      : "Your order is ready! We'll contact you to arrange a pickup time.";
  }
  if (status === "Shipped") return "Your order is on its way.";
  if (status === "Picked Up") return "You've picked up your order. Enjoy!";
  if (status === "Cancelled") {
    return "This order was cancelled. If you have questions, please get in touch.";
  }
  return ""; // a status this page doesn't know yet
}

export default function OrderStatus({ status, deliveryMethod }) {
  const isShip = deliveryMethod === "ship";
  // The last step depends on how the order is delivered.
  const steps = [
    "Received",
    "In Progress",
    "Ready",
    isShip ? "Shipped" : "Picked Up",
  ];
  // Where the order is: 0 for Received up to 3 for the last step.
  // indexOf gives -1 when the status isn't a step (Cancelled).
  const current = steps.indexOf(status);

  return (
    <section
      aria-labelledby="order-status"
      className="rounded-lg border border-stone-200 p-4"
    >
      <h2 id="order-status" className="mb-3 text-xl font-semibold">
        Status: {status}
      </h2>
      {current !== -1 && (
        <ol className="mb-3 grid grid-cols-4 gap-2 text-center text-sm">
          {steps.map((step, index) => (
            <li
              key={step}
              // Tells screen readers which step the order is on.
              aria-current={index === current ? "step" : undefined}
              className={
                index <= current
                  ? "border-t-4 border-rose-600 pt-2 font-medium"
                  : "border-t-4 border-stone-200 pt-2 text-stone-500"
              }
            >
              {step}
            </li>
          ))}
        </ol>
      )}
      <p className="text-stone-700">{statusMessage(status, isShip)}</p>
    </section>
  );
}
