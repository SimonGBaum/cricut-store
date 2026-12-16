// The "/about" page (#53): the shop owner's story, how an order works, a few
// photos of past work from the photo library, and how to get in touch.
// Wired up in App.jsx; linked from the NavBar and the Footer.
//
// The text she writes lives in STORY and CONTACT_LINKS below. Anything marked
// "TODO (shop owner)" is a safe placeholder for her to replace before launch.

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiGet } from "../api.js";
import { usePageTitle } from "../usePageTitle.js";

// TODO (shop owner): replace with her own story, one string per paragraph.
const STORY = [
  "Every item in this shop is designed and cut by hand with a Cricut machine: vinyl decals, heat-transfer shirts, tumblers, signs and gifts.",
  "Nothing is made ahead of time. Each piece is made after you order it, so it can carry your name, your colors or your date.",
];

// How many library photos to show. She picks which ones by moving them to
// the front on Admin → Photos (#87).
const PHOTO_COUNT = 3;

// TODO (shop owner): add how customers can reach her, one entry per way, e.g.
//   { label: "Email", href: "mailto:hello@example.com", text: "hello@example.com" },
//   { label: "Facebook", href: "https://facebook.com/...", text: "Our Facebook page" },
// While the list is empty, the page shows a note about order follow-up instead.
const CONTACT_LINKS = [];

export default function AboutPage() {
  usePageTitle("About");
  // The first few gallery photos. Stays empty if they don't load: they're
  // decoration, so the section just doesn't show.
  const [photos, setPhotos] = useState([]);

  // Runs once, after the page first appears. Errors are ignored on purpose
  // (see above).
  useEffect(() => {
    apiGet("/api/photos")
      .then((list) => setPhotos(list.slice(0, PHOTO_COUNT)))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-3xl font-bold">About the Shop</h1>
      {STORY.map((paragraph) => (
        <p key={paragraph} className="mb-4 text-stone-700">
          {paragraph}
        </p>
      ))}

      <h2 className="mt-8 mb-3 text-2xl font-semibold">How an order works</h2>
      <ol className="list-decimal space-y-2 pl-6 text-stone-700">
        <li>
          Pick your items, add any personalization, and place your order.
          Nothing is charged on the website.
        </li>
        <li>
          We contact you to confirm the details, then send an invoice you can
          pay with PayPal, Venmo or Square (or cash at pickup).
        </li>
        <li>
          We make it by hand. You can follow its status on your profile page.
        </li>
        <li>We ship it to you, or you pick it up locally.</li>
      </ol>

      {photos.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 text-2xl font-semibold">Some of our work</h2>
          <ul className="grid grid-cols-3 gap-4">
            {photos.map((photo) => (
              <li key={photo.id}>
                {/* Cropped to neat squares, like the Gallery's thumbnails. */}
                <img
                  src={photo.thumbUrl}
                  alt={photo.altText}
                  width={photo.width}
                  height={photo.height}
                  className="aspect-square w-full rounded-lg object-cover"
                />
              </li>
            ))}
          </ul>
          <p className="mt-3">
            <Link to="/gallery" className="text-rose-600 underline">
              See the whole gallery
            </Link>
          </p>
        </>
      )}

      <h2 className="mt-8 mb-3 text-2xl font-semibold">Get in touch</h2>
      {CONTACT_LINKS.length > 0 ? (
        <ul className="mb-4 space-y-1 text-stone-700">
          {CONTACT_LINKS.map((contact) => (
            <li key={contact.label}>
              <span className="font-medium">{contact.label}:</span>{" "}
              <a href={contact.href} className="text-rose-600 underline">
                {contact.text}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-stone-700">
          After you place an order, we'll reach out using the email or phone
          number on your account to confirm the details.
        </p>
      )}
      <p className="text-stone-700">
        Common questions are answered on our{" "}
        <Link to="/faq" className="text-rose-600 underline">
          FAQ & policies
        </Link>{" "}
        page.
      </p>
    </div>
  );
}
