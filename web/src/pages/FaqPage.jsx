// The "/faq" page (#54): common questions plus the shop's policies (ordering,
// payment, making and delivery, returns, privacy). Linked from the Footer and
// from the "Made to order" note on every product page. Wired up in App.jsx.
//
// All the text lives in SECTIONS below, so changing a policy means changing
// one string. Answers marked "TODO (shop owner)" are safe placeholders: she
// should confirm or replace them before launch.

import { Link } from "react-router";
import { usePageTitle } from "../usePageTitle.js";

const SECTIONS = [
  {
    title: "Ordering & payment",
    questions: [
      {
        question: "How do I place an order?",
        answer:
          "Add items to your cart and check out. You'll need a free account, so you can follow your order's status on your profile page. Placing an order doesn't charge you anything: it sends the shop a request.",
      },
      {
        question: "How do I pay?",
        answer:
          "After your order is placed, we confirm the details with you (custom work often needs a quick conversation). Then we send an invoice you can pay with PayPal, Venmo or Square. For local pickup, you can also pay cash when you pick up.",
      },
      {
        question: "Can I personalize my order?",
        answer:
          "Many items have a Personalization box on their page. Tell us the name, colors, date or anything else you'd like, and we'll check the details with you before we start.",
      },
    ],
  },
  {
    title: "Making & delivery",
    questions: [
      {
        question: "How long will my order take?",
        // TODO (shop owner): add a typical time, e.g. "Most orders are ready in 5–7 days."
        answer:
          "Every piece is made by hand after you order, so timing depends on the item and how many orders are ahead of yours. You'll get an estimate when we confirm your order.",
      },
      {
        question: "Do you ship?",
        // TODO (shop owner): add where you ship and which carrier you use.
        answer:
          "Yes. Choose Ship at checkout. Shipping isn't included in the website's total: its cost is added to your invoice.",
      },
      {
        question: "Can I pick up my order locally?",
        // TODO (shop owner): add the pickup area or how pickup works.
        answer:
          "Yes. Choose Local pickup at checkout. It's free, and we'll arrange a time and place when we confirm your order.",
      },
    ],
  },
  {
    title: "Returns & changes",
    questions: [
      {
        question: "Can I return an item?",
        // TODO (shop owner): confirm this return policy, and add a time limit if you want one.
        answer:
          "Because personalized items are made just for you, they can't be returned or exchanged. If your order arrives damaged or isn't what you asked for, let us know and we'll make it right.",
      },
      {
        question: "Can I change or cancel my order?",
        // TODO (shop owner): confirm when changes or cancellations stop being possible.
        answer:
          "Contact us as soon as you can. Once we've started making your order, changes may not be possible.",
      },
    ],
  },
  {
    title: "Privacy",
    questions: [
      {
        question: "What information do you keep?",
        answer:
          "Your name and email, plus your phone number and address if you add them, so we can make and deliver your order. We also keep your order history. Your password is stored scrambled (hashed), so no one can read it.",
      },
      {
        question: "Do you share or sell my information?",
        // TODO (shop owner): this is your promise to customers. Confirm it.
        answer: "No. It's used only for your orders.",
      },
      {
        question: "Does the site use cookies?",
        answer:
          "Just one, to keep you logged in. There are no ad or tracking cookies. Your cart is saved in your own browser, on your device.",
      },
      {
        question: "Do you see my card number?",
        answer:
          "No. The website never asks for card details. Payments go through PayPal, Venmo or Square, or cash at pickup.",
      },
    ],
  },
];

export default function FaqPage() {
  usePageTitle("FAQ & policies");
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">FAQ & policies</h1>
      {SECTIONS.map((section) => (
        <section key={section.title} className="mb-8">
          <h2 className="mb-3 text-2xl font-semibold">{section.title}</h2>
          {section.questions.map((item) => (
            <div key={item.question} className="mb-4">
              <h3 className="font-medium">{item.question}</h3>
              <p className="mt-1 text-stone-700">{item.answer}</p>
            </div>
          ))}
        </section>
      ))}
      <p className="text-stone-700">
        Still have a question? See the{" "}
        <Link to="/about" className="text-rose-600 underline">
          About page
        </Link>{" "}
        for how to reach us.
      </p>
    </div>
  );
}
