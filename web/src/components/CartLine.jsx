// One line in the cart (#33): picture, name (linked to the product), price,
// personalization note, a quantity box, Remove, and the line total.
// Used by CartPage, once per cart line.

import { useId, useState } from "react";
import { Link } from "react-router";
import { formatPrice } from "../formatPrice.js";
import { useCart } from "../context/CartContext.jsx";
import FormField from "./FormField.jsx";

export default function CartLine({ item, unavailable = false }) {
  const { changeQuantity, removeItem } = useCart();
  // A unique id for this line's quantity box. Every line has a box, so a
  // fixed id like "quantity" would repeat, and the labels would point at
  // the wrong box.
  const quantityId = useId();
  // What's typed in the box. Kept apart from item.quantity so the box can be
  // empty for a moment while someone types a new number.
  const [draft, setDraft] = useState(String(item.quantity));

  function handleQuantityChange(event) {
    const text = event.target.value;
    setDraft(text);
    // Update the cart right away (changeQuantity tidies it to 1-99), so the
    // totals change as you type. Skip it while the box is empty.
    if (text !== "") changeQuantity(item.lineId, text);
  }

  // Leaving the box shows the number the cart really kept: 150 shows 99,
  // and an empty box goes back to the last number.
  function handleQuantityBlur() {
    setDraft(String(item.quantity));
  }

  const productLink = `/products/${item.productId}`;

  // The product was hidden or removed from the shop: show it greyed out with
  // only a Remove button. No link (its page would say "not found") and no
  // quantity or total (it can't be bought).
  if (unavailable) {
    return (
      <li className="flex gap-4 py-4">
        <img
          src={item.imageUrl}
          alt=""
          className="h-24 w-24 rounded border border-stone-200 object-cover opacity-50 grayscale"
        />
        <div className="flex-1">
          <p className="font-semibold text-stone-500">{item.name}</p>
          <p className="text-sm font-medium text-red-700">
            No longer available
          </p>
          <button
            type="button"
            onClick={() => removeItem(item.lineId)}
            aria-label={`Remove ${item.name} from cart`}
            className="mt-2 text-sm text-rose-600 underline hover:text-rose-700"
          >
            Remove
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex gap-4 py-4">
      {/* The picture is a second link to the same page as the name beside
          it, so keyboard and screen reader users skip it (#57): tabIndex -1
          takes it out of the Tab order, aria-hidden hides it from screen
          readers. alt="" because the name says what it is. */}
      <Link
        to={productLink}
        tabIndex={-1}
        aria-hidden="true"
        className="shrink-0"
      >
        <img
          src={item.imageUrl}
          alt=""
          className="h-24 w-24 rounded border border-stone-200 object-cover"
        />
      </Link>

      <div className="flex-1">
        <Link to={productLink} className="font-semibold hover:underline">
          {item.name}
        </Link>
        <p className="text-sm text-stone-500">
          {formatPrice(item.priceCents)} each
        </p>
        {item.personalization && (
          // whitespace-pre-line keeps any line breaks typed in the note.
          <p className="mt-1 whitespace-pre-line text-sm text-stone-700">
            <span className="font-medium">Note:</span> {item.personalization}
          </p>
        )}

        <div className="mt-2 flex items-end gap-4">
          <div className="w-20">
            <FormField
              id={quantityId}
              label="Quantity"
              type="number"
              inputMode="numeric"
              min="1"
              max="99"
              value={draft}
              onChange={handleQuantityChange}
              onBlur={handleQuantityBlur}
            />
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.lineId)}
            aria-label={`Remove ${item.name} from cart`}
            className="pb-2 text-sm text-rose-600 underline hover:text-rose-700"
          >
            Remove
          </button>
        </div>
      </div>

      <p className="font-semibold">
        {formatPrice(item.priceCents * item.quantity)}
      </p>
    </li>
  );
}
