# Zee Signature Bakes website

Static multi-page site (no build step, no libraries). Open `index.html` in a browser, or upload the whole folder to any host (Netlify, Vercel, GitHub Pages, cPanel).

## Pages
index · about · menu (filter + search) · breads · cakes · donuts · snacks · **product** (opens when you tap any item) · gallery · order · contact

## 1. Change the business details
Open `site.js` and edit the `SITE` block at the top: brand name, phone, WhatsApp number (country code, no +), email, address, hours, social links.

## 2. Change the menu
In `site.js`, edit the `P` list. Each line is: id, category, name, description, price (Naira), emoji, tag, flags (`r` = 3D ring, `f` = favourites).
The `INFO` list just below it holds each item's ingredients and the chips customers can tap to remove (e.g. Onions, Cabbage).

## 3. Add real photos
Drop JPGs into the `images/` folder. They appear automatically; if a file is missing, a friendly animated emoji shows instead.
- Hero: `images/hero.jpg` (square works best)
- About: `images/about.jpg`
- Gallery: `images/gallery-1.jpg` … `gallery-9.jpg`
- Any menu item: `images/<id>.jpg`, e.g. `images/milky-caramel-donut.jpg`, `images/chicken-shawarma.jpg`
Tip: resize photos to about 1200px wide and keep each under 300 KB.

## How ordering works
Tap an item to open its page, remove what you don't want, add a note, choose quantity, Add to order. The cart button (top right) opens the order drawer: +/- change quantity in place. **Order now** and **Chat with baker** open WhatsApp with every item, removed ingredients, notes and the total already written. The Order page is for delivery details and photos.

## 4. Make orders and messages arrive
The order and contact forms accept up to 3 photos.
- Default: the form opens WhatsApp with the full order text (customers attach photos in the chat).
- Better: create a free form endpoint (Formspree, Getform, etc.), paste its URL into `formEndpoint` in `site.js`. Orders and the 3 photos are then emailed to the baker. Check your provider's file-upload limits.

## 5. Colours
Edit the variables at the top of `style.css` (`--o`, `--od`, `--peach`).

## Notes
- Prices and descriptions are sample content. Replace the About text with the baker's real story.
- Animations switch off automatically for visitors who prefer reduced motion.

- The shawarma drawing loader shows once per visit. To show it on every page, delete the two `sessionStorage` lines in `loader.js`.

## New in v4
- **My orders** (`orders.html` + the "My orders" tab in the basket drawer): every time a customer taps *Order now* (or submits the order form) the order is saved on their device with an ID like `GC-1212-001`. They can Reorder, Resend to WhatsApp, Mark received or delete it. (Stored in the browser's localStorage, so it is per phone/browser, not on a server.)
- **Order-sent screen**: animated tick after *Order now*, reminding the customer to press Send in WhatsApp.
- **Saved hearts** on every product + a "♥ Saved" filter on the menu.
- **Open now / Closed badge** on the home hero and contact page. Edit hours in `SITE.open` in `site.js`.
- Phone tab bar tucks away when scrolling down and returns when scrolling up.

## New in v5: product types
Similar items are grouped into one card (Bread, Cupcakes, Celebration Cakes, Donuts, Shawarma, Pies, Rolls). Tap the card, then pick the type on the product page. Edit the groups in the `FAM` list in `site.js`.

## v6: real client info (from her banner)
Brand: Zee Signature Bakes, Sapele. Phone 0810 269 5233, TikTok "Zee Signature Bakes". Menu rebuilt from the banner: 7 cake flavours, premium shawarma, juicy meat pie, donuts of all kinds, banana bread, chin chin, spicy puff-puff, egg roll, cinnamon rolls, waffles, BBQ spicy grilled fish. **Prices, opening hours and the other cake photos are placeholders** until the baker sends the real ones. Edit prices in the `P` list in `site.js`.

## v7: new features
1. **Smart basket**: pickup/delivery, name, phone, address, date/time and payment choice, all remembered on the device and written into the WhatsApp order.
2. **Delivery fee by area** (edit `SITE.delivery` in `site.js`; fees are samples) with free delivery above a set amount.
3. **Promo codes** (`SITE.promos`, samples ZEE10 and WELCOME).
4. **Cake builder** (`cake-builder.html`): flavour, size, colour, finish, message, up to 3 photos, live preview and price estimate, sent to WhatsApp and saved in My orders.
5. **Party planner** (`party.html`): guests and party type give a suggested order you can edit and add to the basket in one tap.
6. **FAQ** (`faq.html`) with search. Edit the answers in the file.
7. **Announcement ribbon** (`SITE.announce`; empty text hides it).
8. **Menu sorting** (featured, price, A to Z).
9. **Recently viewed** on the home and product pages.
10. **Sold-out toggle**: put item ids in `SITE.soldOut` and the card shows Sold out.
11. **Install as an app** (`manifest.json`, `sw.js`, `icons/`): works once the site is online on https; also keeps the site working offline.
Change the `V` version name in `sw.js` whenever you update the site, so phones pick up the new files.

## v8 — chat, accounts and motion

- **chat.js**: floating gooey launcher. Visitors choose **Chat here** (in-app assistant with quick answers, saved on the device) or **WhatsApp**. "Send this chat to the baker" forwards the conversation to WhatsApp. There is no live server: the in-app replies are automatic. For live two-way chat, plug in a service such as Tawk.to, Crisp or Firebase.
- **account.js + account.html**: log in, sign up, profile, log out, forgot password (via WhatsApp). The header has a Log in button. Checkout is prefilled for logged-in customers and sign-up applies the `WELCOME` promo. Accounts live **only on the visitor's device** (password hashed, never sent anywhere). For accounts that work on every device, replace `apiSignup`, `apiLogin` and `apiUpdate` in `account.js` with calls to a backend (Firebase Auth or Supabase).
- **motion.js + style.css**: 3D tilt with glare, number pop-in, text swaps, confetti, gooey menu, icon swaps, success check, avatar and card-stack hovers, error shake, input-clear dissolve, skeleton loaders, blurred text reveal, shimmer text, edge glow, dropdown morph, toasts, like particles, arrow hover, checkbox draw.
- `sw.js` cache is now `zee-v8`.
- Still placeholders: prices, opening hours, delivery fees, promo codes.
