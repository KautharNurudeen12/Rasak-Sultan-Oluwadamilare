# RSD Jersey Plug

Jersey store for Lagos. Plain HTML, CSS and JavaScript, with no build step. It can be installed on a phone as an app (PWA).

## Run it on your computer
```
python -m http.server 8000
```
Open http://localhost:8000. Run the tests with `npm test` (needs Node.js).

## Put it on GitHub
Create an empty repository named `rsd-jersey-plug` on github.com, then in this folder:
```
git init
git add .
git commit -m "First version of RSD Jersey Plug"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/rsd-jersey-plug.git
git push -u origin main
```

## Make it live (GitHub Pages)
Repository **Settings > Pages > Deploy from a branch > main, / (root) > Save**.
Your site will be at `https://YOUR-USERNAME.github.io/rsd-jersey-plug/`.
Free accounts need the repository to be public. Check GitHub's current Pages usage rules for online shops, or host the same files on Netlify or Cloudflare Pages.

## Turn it into an app
- **Install from the browser:** on Android Chrome, open the menu and choose *Install app* or *Add to Home screen*. On iPhone Safari, tap *Share > Add to Home Screen*.
- **Android package:** enter your live address at https://www.pwabuilder.com and follow the Android steps. Publishing on Google Play needs a developer account.
- **iPhone App Store:** needs a wrapper such as Capacitor, a Mac and an Apple developer account.

## Change your store
| What | File |
|---|---|
| Phone number, delivery fees, Paystack key | `js/config.js` |
| Jerseys, prices, sizes | `js/products.js` |
| Photos | `assets/products/` |
| Colours | top of `css/styles.css` |

## Online payment
1. Create a Paystack account and copy your **test public key** (`pk_test_...`) into `js/config.js`.
2. Test a payment, then switch to your live public key.
3. **Before delivering, confirm in your Paystack dashboard that the payment succeeded and the amount is correct.** This app has no server, so a message or amount from a customer's phone can be faked. Add a server with payment verification when orders grow.

## Before you launch
- Replace the sample prices and delivery fees.
- Use photos you have the right to use, ideally of your own stock.
- Sell only licensed jerseys, and describe each one accurately.
