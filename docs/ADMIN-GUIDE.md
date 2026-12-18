# Shop Admin Guide

How to run the shop day to day: photos, products, orders and backups. Every step happens on the website itself. Nothing here needs a computer program or any code.

**The shop's address:** https://api-production-45a5c235.up.railway.app (this changes once the shop has its own domain name).

Everything works on a phone too. On a phone, tap **Menu** at the top to see the links.

---

## Contents

1. [Getting into the admin pages](#1-getting-into-the-admin-pages)
2. [A quick tour of the Admin page](#2-a-quick-tour-of-the-admin-page)
3. [Photos](#3-photos)
4. [Products](#4-products)
5. [Orders, from "new order" to "done"](#5-orders-from-new-order-to-done)
6. [Backups (once a month)](#6-backups-once-a-month)
7. [Your routine at a glance](#7-your-routine-at-a-glance)
8. [When something looks wrong](#8-when-something-looks-wrong)
9. [Things Simon does](#9-things-simon-does)

---

## 1. Getting into the admin pages

**The first time only:**

1. On the shop, click **Login**, then **Create an account**, using your own email and a password.
2. Tell Simon which email you used. He switches that account to "shop owner". (This is done once, on the server. See [section 9](#9-things-simon-does).)

**Every time after that:**

1. Click **Login** and sign in.
2. An **Admin** link appears in the top bar, next to Profile. Only your account sees it. Customers never do.
3. Click **Admin**.

You stay logged in for 7 days after your last visit. If you're asked to log in again, that's normal.

---

## 2. A quick tour of the Admin page

The Admin page has three cards and a backup box:

| Card | What it's for |
|---|---|
| **Products** | Add, edit, hide or show the things you sell. |
| **Orders** | See new orders, contact customers, and update each order's status. |
| **Photos** | Upload photos, label them, and choose which ones show in the Gallery. |
| **Backups** | Download a copy of the whole shop, once a month. |

Every admin page has a **← Shop admin** link at the top to get back here.

> **Tip:** add photos before products. Each product's picture is chosen from your photo library, so the photo needs to be uploaded first.

---

## 3. Photos

Your photo library does two jobs:

- It fills the **Gallery** page, where customers browse your past work.
- It's where each **product's picture** comes from.

Go to **Admin → Photos**.

### Upload photos

1. **Drag photos onto the dashed box**, or click it to choose them. On an iPhone, it opens your photo library.
2. You can add **up to 20 photos at a time**, up to 30 MB each. iPhone photos (HEIC), JPEG, PNG and WebP all work.
3. Wait for "Added 5 photos" (or however many). Big uploads take a few seconds.
4. The new photos appear as cards below. **Label each one** (next step).

If a file can't be added, a red message names it. Usually it isn't a photo, or it's a format the shop can't read. Try saving it as a JPEG.

### Label a photo

Each photo card has a small form:

| Box | What to type |
|---|---|
| **Title** | A short name, e.g. *Pink Teacher Tumbler*. |
| **Description** | What's in the photo, for people who can't see it (screen readers read this aloud). e.g. *Pink tumbler with the name Emma in white script.* |
| **Category** | Optional. e.g. *Tumblers*. Once photos have 2 or more categories, the Gallery shows filter buttons for them. The box suggests categories you've already used: pick from those so the spelling stays the same. |
| **Order** | Where it shows in the Gallery. **Lower numbers show first.** Every photo starts at 0. Use `-1` to move one to the very front, or 10, 20, 30 to set an order. Photos with the same number show oldest first. |

Click **Save** on that card. You'll see "Saved." Each card saves on its own, so save each one you change.

### Hide or show a photo

- Click **Hide** on a card to take it out of the Gallery without deleting it. The card fades and shows a **Hidden** badge.
- Click **Show** to put it back.

If a hidden photo is a product's picture, that product shows a "Photo coming soon" picture until you show the photo again or choose a different one.

### Replace a photo

Click **Replace** and choose a new picture. The new picture takes the old one's place everywhere: in the Gallery and on any product that uses it. The title, description and order stay the same.

Use this when you have a better shot of the same item.

### Delete a photo

1. Click **Delete**, then **OK** to confirm. **This can't be undone.**
2. A photo that is a product's picture **can't be deleted**. You'll see which product uses it. Go to that product, choose a different photo, save, then come back and delete.

Each card shows **"Used by 1 product"** or **"Not used by a product"**, so you can tell before you try.

---

## 4. Products

Go to **Admin → Products**. The list shows every product, including hidden ones (grayed out), with its photo, category, price, whether it's featured, and whether it's in the shop.

### Add a product

1. Click **Add product**.
2. Fill in the form:

   | Box | What to type |
   |---|---|
   | **Name** | What customers see, e.g. *Teacher Appreciation Tumbler*. About 40 characters or fewer fits nicely on the product card. |
   | **Description** | One to three sentences: what it is, size, material, and what can be customized. |
   | **Category** | The filter button it's listed under on the home page, e.g. *Tumblers*, *Shirts*, *Decals*, *Signs*, *Gifts*. Pick one from the suggestions or type a new one. **Spell it the same way every time:** "Shirt" and "Shirts" would show as two separate buttons. |
   | **Price** | In dollars for one item, e.g. `24.99`. A `$` is fine but not needed. |

3. Tick the boxes that apply:
   - **Customers can add personalization:** a box appears on the product page for the customer to type a name, date or message. You'll see what they typed on the order.
   - **Featured on the home page:** shows it in the **Featured** section at the top of the home page. Pick about 2 to 4 favorites.
4. **Choose a photo:** click one of the thumbnails from your library. The chosen one gets a pink border. Choose **No photo** if you don't have one yet (the product shows "Photo coming soon").
5. Click **Save**. You're taken back to the product list, and the product is in the shop right away.

### Edit a product

1. Click **Edit** next to the product.
2. Change anything, then click **Save**. Or click **Cancel** to leave without changes.

Changing a price or name **doesn't change orders already placed**. Each order keeps the name and price from the moment it was placed.

### Hide or show a product

- Click **Hide** to take a product out of the shop (sold out, seasonal, retired). Customers can't find, search or order it, and its row turns gray with a **Hidden** badge.
- Click **Show** to put it back on sale.

There's no Delete button for products, on purpose: hiding keeps past orders tidy, and you can bring a product back anytime.

If a customer already had a now-hidden product in their cart, checkout tells them "Some items in your cart are no longer available."

---

## 5. Orders, from "new order" to "done"

The shop takes **order requests**, not payments. Nobody pays on the website. The customer places an order, and you confirm the details and send an invoice.

> **Important: the shop doesn't send emails.** You won't get an email when an order comes in, and customers don't get one when you change the status. Check the Orders page regularly, and contact customers yourself.

### Find new orders

1. Go to **Admin → Orders**. Orders are listed newest first.
2. Click **Received** at the top to see only new orders you haven't started. Click **All** to see everything again.
3. Each row shows the order number, date, customer name and email, number of items, **Ship** or **Pickup**, the total, and the status.
4. Click the **order number** (e.g. **#12**) to open it.

### Work through an order

Each order page shows everything you need to make it and bill it:

- **Customer:** name, email and phone. Click the email to write to them, or the phone number to call (on a phone).
- **Items:** each product, how many, the price, and any **Personalization** the customer typed.
- **Delivery:** the shipping address, or "Local pickup".
- **Customer's notes:** anything extra they wrote at checkout.
- **Subtotal:** items only. **Shipping isn't included**, so add it to your invoice.

**Step by step:**

1. **Check the details.** Personalization spelling, colors, sizes, notes. Email or call the customer if anything is unclear.
2. **Send an invoice** through PayPal, Venmo or Square for the subtotal plus shipping (if it ships). For pickup, you can take cash at pickup instead.
3. **Update the status** as you go (next section).

### Change an order's status

1. Open the order.
2. Choose the new status in the **Change status** menu.
3. Click **Save**. You'll see "Saved. Order #12 is now In Progress."

The customer sees the status on their own order page (under **Profile**). Here's what each status tells them:

| Status | When to use it | What the customer reads |
|---|---|---|
| **Received** | Set automatically when they order. | "We have your order. We'll look it over, get in touch if we have any questions, and send you an invoice. Nothing has been charged yet." |
| **In Progress** | You've started making it. | "We're making your order now." |
| **Ready** | It's made. | Shipping: "Your order is made and will ship soon." Pickup: "Your order is ready! We'll contact you to arrange a pickup time." |
| **Shipped** | You've mailed it. *(Only offered for shipping orders.)* | "Your order is on its way." |
| **Picked Up** | They've collected it. *(Only offered for pickup orders.)* | "You've picked up your order. Enjoy!" |
| **Cancelled** | The order won't go ahead. You'll be asked to confirm first. | "This order was cancelled. If you have questions, please get in touch." |

For a pickup order, when you set **Ready**, contact the customer to arrange a time. The site tells them you will.

You can move a status backward too (e.g. from Ready back to In Progress) if you set the wrong one.

---

## 6. Backups (once a month)

The shop doesn't back itself up automatically. A backup is one file with **everything**: products, orders, customer accounts and photos. If something ever went badly wrong, Simon can put the shop back the way it was on the day of the backup.

**On the 1st of every month (about 2 minutes):**

1. Go to **Admin** and click **Download backup**. With lots of photos it can take a minute.
2. A file downloads, named like `shop-backup-2026-12-17.zip`.
3. Move it **off your computer** into a cloud folder such as Google Drive or OneDrive.
4. Keep the **last 3 months** of backups. Delete older ones.

**Keep backups private.** They contain customers' names, emails and addresses. (Passwords are scrambled and can't be read.)

> **Tip:** set a repeating calendar reminder, "Download shop backup", on the 1st of each month.

---

## 7. Your routine at a glance

| How often | What to do |
|---|---|
| **Every day or two** | **Admin → Orders → Received.** Contact new customers, send invoices. |
| **As you work** | Move orders along: **In Progress → Ready → Shipped / Picked Up**. |
| **When you finish something nice** | Photograph it, upload it in **Admin → Photos**, give it a title and description. |
| **When something sells out or goes out of season** | **Hide** it in **Admin → Products**. **Show** it again later. |
| **Now and then** | Refresh which products are **Featured** (about 2 to 4). |
| **1st of the month** | **Download backup** and move it to your cloud drive. |

---

## 8. When something looks wrong

| What you see | What to do |
|---|---|
| **No Admin link in the top bar** | Make sure you're logged in with your own account. If you are, ask Simon to check it's set as the shop owner. |
| **"Shop owner only" message** | You're logged in as a different (customer) account. Log out and log in with yours. |
| **Asked to log in again** | Normal after 7 days without a visit. Just log in. |
| **A product shows "Photo coming soon"** | It has no photo, or its photo is hidden. Edit the product and choose a photo, or **Show** the photo in Admin → Photos. |
| **"This photo is the picture for …" when deleting** | A product still uses it. Choose a different photo on that product first. |
| **A photo won't upload** | Check it's a photo (HEIC, JPEG, PNG or WebP) and under 30 MB. Try fewer at once (20 max). |
| **The same category shows up as two buttons on the home page** | The spelling differs on some products ("Shirt" vs "Shirts"). Edit those products so they all match. |
| **A customer says they can't order something** | It's probably hidden. Check **In the shop** on the Products page. |
| **The site doesn't load for about a minute** | Simon may be updating it. Wait a minute and refresh. |
| **Anything else, or an error message** | Note what you clicked and what it said (a screenshot is perfect), and send it to Simon. |

---

## 9. Things Simon does

These need the server or the code, so ask Simon:

- **Making an account the shop owner** (the first-time setup in [section 1](#1-getting-into-the-admin-pages)).
- **Restoring a backup.**
- **Changing the shop's name**, or the text on the **About** and **FAQ** pages.
- **Setting up the shop's own domain name.**
- **Anything about online payments** (the shop doesn't take card payments yet).

*(For Simon: the steps for these are in the README, under "The live site" and "Backups".)*
