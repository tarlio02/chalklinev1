# Setting up Chalkline subscriptions (on an iPad)

Everything below is done in Safari, in three dashboards: **Polar** (payments), **Supabase** (where plans are saved) and **Cloudflare** (the worker). No computer or command line is needed.

Your worker address is `https://api.takundamambudzi02.workers.dev`.

Do the parts in order. Polar's and Cloudflare's menus change from time to time, so a button may have a slightly different name than written here.

---

## Part 1. Polar: make the six products

The paywall offers two tiers, each with three billing cycles. In Polar, each one is its own product.

1. Go to **polar.sh**, sign in and open your organization.
2. Open **Products**, then tap **New product**. Make these six, each as a **subscription** with the price and interval shown:

   | Product name | Price | Billing interval |
   |---|---|---|
   | Chalkline Pro Weekly | $6.99 | every week |
   | Chalkline Pro Monthly | $12.99 | every month |
   | Chalkline Pro Yearly | $59.99 | every year |
   | Chalkline Max Weekly | $9.99 | every week |
   | Chalkline Max Monthly | $19.99 | every month |
   | Chalkline Max Yearly | $89.99 | every year |

   Keep **"Pro"** or **"Max"** in every name. The worker can use the name to tell the tiers apart.

3. **The Pro Weekly $1.99 first week:** the paywall shows "$1.99 first week, then $6.99/wk".
   - Open **Discounts** (under Products), then **New discount**.
   - Make it a fixed **$5.00 off**, lasting **once** (the first payment only), for the Pro Weekly product.
   - You'll attach it to the Pro Weekly checkout link in Part 2.
4. Open each **Max** product and copy its **Product ID**. Paste the three IDs into Notes, labelled Weekly, Monthly and Yearly; they're needed in Part 4.

## Part 2. Polar: one checkout link per product

1. Open **Products → Checkout Links**, then tap **New link**.
2. Make six links, one per product. For the **Pro Weekly** link, also choose the $5 discount from Part 1.
3. In each link's settings, set the **success URL** to `https://chalklinestudy.com/`. After paying, people come back to the app, and their plan switches on by itself within a few seconds.
4. Copy each link's URL (it starts with `https://buy.polar.sh/...`) into Notes, labelled with its plan.

## Part 3. Polar: the webhook

This is how Polar tells the worker that someone paid, renewed or cancelled.

1. Open **Settings → Webhooks**, then tap **Add endpoint**.
2. Fill it in like this:
   - **URL:** `https://api.takundamambudzi02.workers.dev/polar/webhook`
   - **Format:** **Raw**.
   - **Events:** tick `order.paid`, `order.refunded`, `subscription.created`, `subscription.active`, `subscription.updated`, `subscription.canceled`, `subscription.uncanceled`, `subscription.past_due`, `subscription.paused`, `subscription.resumed` and `subscription.revoked`.
   - Already made the webhook? Open it, tick the ones that are missing (`subscription.past_due` matters most) and save.
3. Save, then copy the endpoint's **secret** into Notes.
4. Open **Settings → General** and copy your **Organization ID** into Notes too. It's only used if you ever hand out license keys.

## Part 3b. Polar: an access token, so Pro users can move up to Max

When someone on Pro picks Max, the worker switches their existing subscription over to the Max product. They keep one subscription and pay the difference, instead of buying a second plan on top.

1. In Polar, open **Settings → General** (or **Settings → Developers**) and find **Organization Access Tokens**.
2. Tap **New token**.
   - Give it a name like `chalkline worker`.
   - Choose no expiry, or a long one. When it expires, upgrades stop until you make a new one.
   - Tick two scopes: **`subscriptions:write`** (for Pro → Max) and **`customer_sessions:write`** (for the **Manage subscription** button, see Part 3c).
3. Copy the token into Notes. Polar shows it only once.
   - Already made the token without `customer_sessions:write`? Make a new one with both scopes and replace `POLAR_ACCESS_TOKEN` in Cloudflare.

## Part 3c. How renewals and failed payments work

Nothing to switch on in Polar: every subscription **renews automatically** at the end of each week, month or year until the student cancels. The worker follows along:

| What happens | What the student gets |
|---|---|
| Renewal paid | The plan carries on to the end of the new period. |
| Renewal payment **fails** | **Free plan straight away.** The app shows "Your renewal payment didn't go through" with an **Update payment method** button. Buying again is blocked, so they can't end up with two subscriptions. |
| Polar retries the card and it works, or they put in a new card | The plan comes back by itself, usually within seconds. |
| Polar gives up retrying | The subscription ends; they stay on Free and can subscribe again any time. |
| They cancel | They keep the plan until the end of the period they paid for, then move to Free. |

**Refunds:** when you refund a subscription payment **in full** in Polar, the worker ends that subscription too, so it never renews, and the student moves to Free at once. A part refund changes nothing. This needs the `order.refunded` event ticked on the webhook (Part 3).

The **Manage subscription** button (Settings → Plan and usage → Billing) opens Polar's billing page for that student, where they update their card, see receipts or cancel. It needs the `customer_sessions:write` scope from Part 3b. If you'd rather not give the token that scope, add the Text variable `POLAR_PORTAL_URL` with your public portal page, `https://polar.sh/<your-org>/portal`; students then sign in there with their email.


## Part 4. Cloudflare: put everything into the worker

1. Go to **dash.cloudflare.com**, then **Workers & Pages**, and open the **api** worker.
2. **Update the code:**
   - Tap **Edit code**, select everything in the editor and delete it.
   - Paste in the new `worker.js` I sent you, then tap **Deploy**.
   - Pasting on an iPad: open worker.js in the Files app, Select All, Copy, then paste in the editor.
3. Open **Settings → Variables and Secrets**. Add each item below with **Add**, then **Save and deploy** at the end.

   As **Secret** (hidden):

   | Name | Value |
   |---|---|
   | `POLAR_WEBHOOK_SECRET` | the webhook secret from Part 3 |
   | `POLAR_ACCESS_TOKEN` | the access token from Part 3b |
   | `SUPABASE_SERVICE_ROLE_KEY` | only if it isn't there already (it should be, since sync works) |

   As **Text**:

   | Name | Value |
   |---|---|
   | `POLAR_CHECKOUT_PRO_WEEKLY` | Pro Weekly checkout link |
   | `POLAR_CHECKOUT_PRO_MONTHLY` | Pro Monthly checkout link |
   | `POLAR_CHECKOUT_PRO_YEARLY` | Pro Yearly checkout link |
   | `POLAR_CHECKOUT_MAX_WEEKLY` | Max Weekly checkout link |
   | `POLAR_CHECKOUT_MAX_MONTHLY` | Max Monthly checkout link |
   | `POLAR_CHECKOUT_MAX_YEARLY` | Max Yearly checkout link |
   | `POLAR_MAX_PRODUCT_IDS` | the three Max product IDs, separated by commas, no spaces needed |
   | `POLAR_PRODUCT_MAX_WEEKLY` | the Max Weekly product ID |
   | `POLAR_PRODUCT_MAX_MONTHLY` | the Max Monthly product ID |
   | `POLAR_PRODUCT_MAX_YEARLY` | the Max Yearly product ID |
   | `POLAR_ORG_ID` | your Organization ID (optional) |
   | `COMP_ACCOUNTS` | testers who get a plan for free (see Part 4b) |
   | `RESEND_API_KEY` or `BREVO_API_KEY`, and `EMAIL_FROM` | the welcome email (see Part 4c; the key is a **Secret**) |

   If an old `POLAR_CHECKOUT_URL` is there, you can leave it. It's only used for a plan that has no link of its own.

   Optional, for the Pro → Max switch:
   - `POLAR_PRORATION`: leave it out to charge the price difference straight away. Set it to `prorate` to add the difference to their next bill instead.

   Optional, only if the access token doesn't have `customer_sessions:write` (Part 3c):
   - `POLAR_PORTAL_URL`: your public billing page, `https://polar.sh/<your-org>/portal`.

## Part 4b. Testers: give accounts a plan for free

Add the **Text** variable `COMP_ACCOUNTS` with the email addresses of your testers, separated by commas. Each gets **Max** for free. Add `:pro` after an address to give that one **Pro** instead:

```
you@gmail.com, friend@gmail.com, tester@gmail.com:pro
```

- Use the Google email they sign in to Chalkline with.
- It takes effect at once, on all their devices: their app picks it up the next time it opens. No payment, webhook or Polar setup is needed, so testing works before subscriptions are live.
- To take it away, remove the address and **Save and deploy**.
- Max upgrades don't apply to these accounts: the worker tells a free Pro tester to contact support. Change `:pro` to nothing to give them Max.

## Part 4c. Welcome email when someone subscribes

When someone subscribes to Pro or Max, or moves up from Pro to Max, the worker emails them a welcome that lists everything they can now do. It has a **Start learning** button that opens the app.

- Each purchase gets **one** email, even though Polar sends several events for it.
- Renewals send no email.
- Fixing a card after a failed renewal doesn't send another one.
- Testers in `COMP_ACCOUNTS` get no email, because they never pay.

It needs one email service. Choose **one** of these:

**Option A: Resend (best if you own a domain, e.g. chalkline.app)**
1. Sign up at **resend.com**.
2. Open **Domains**, then **Add Domain**. Add the DNS records it shows at your domain provider, and wait for **Verified**.
3. Open **API Keys** and tap **Create API Key** (Sending access). Copy it.
4. In the worker, add the **Secret** `RESEND_API_KEY` with that key.
5. Add the **Text** variable `EMAIL_FROM`, for example `Chalkline <hello@chalkline.app>`. The address must use your verified domain.

**Option B: Brevo (works without a domain, using one email address you own)**
1. Sign up at **brevo.com**.
2. Open **Senders, Domains & Dedicated IPs**, then **Senders**, then **Add a sender**. Add your address (e.g. your Gmail) and click the link Brevo emails you.
3. Open **SMTP & API**, then **API Keys**, then **Generate a new API key**. Copy it.
4. In the worker, add the **Secret** `BREVO_API_KEY` with that key.
5. Add the **Text** variable `EMAIL_FROM`, for example `Chalkline <you@gmail.com>`, using the address you verified.

Mail sent through a service "from" a Gmail address is more likely to land in spam than mail from your own domain. If you get a domain later, switch to Resend.

Optional:
- `EMAIL_REPLY_TO`: where replies go, e.g. your own inbox.
- `APP_URL`: the address the button opens. Set it to `https://chalklinestudy.com/`.

The email goes to the address the student paid with in Polar. For a Pro to Max upgrade, it goes to their Google sign-in email.

If neither key or `EMAIL_FROM` is set, no email is sent and everything else works as before. If the email service is down, the worker tries again on the next event from Polar for that purchase. To check what happened, look in Cloudflare, **Workers & Pages**, **api**, **Logs** for lines starting with `[welcome]`.

## Part 5. Supabase: check the table exists

The worker saves each person's plan in a table called `chalkline_kv`. Your sync already uses it, so it almost certainly exists. To be sure:

1. Go to **supabase.com** and open your project.
2. Open **Table Editor** and look for **chalkline_kv**.
3. If it's missing, open **SQL Editor**, paste this and tap **Run**:

```sql
create table chalkline_kv (
  k text primary key,
  v text not null,
  expires_at timestamptz
);
```

## Part 6. Test it before real customers

1. In Polar, switch to **Sandbox** mode (top of the dashboard) and repeat Parts 1 to 3 there.
   - Sandbox gives you test links and a test webhook secret.
   - Use those in Cloudflare while testing.
2. In the app, sign in, open **Upgrade**, pick a plan and pay with Polar's test card `4242 4242 4242 4242` (any future date, any CVC).
3. Come back to the app.
   - Within a few seconds, the Upgrade button and gift should disappear.
   - On a Max plan, the account shows **Max**.
4. In Polar, open **Webhooks → your endpoint → Deliveries**. Each delivery should show **202**.
   - **403:** the secret in Cloudflare is wrong.
   - **503:** a secret is missing.
5. **Test Pro → Max:** while still in the sandbox, add a **Text** variable `POLAR_API_BASE` with the value `https://sandbox-api.polar.sh`, and use a **sandbox** access token and sandbox Max product IDs.
   - Buy a Pro plan with the test card.
   - In the app, open **Settings → Plan and usage → Billing → Upgrade to Max**, pick a cycle and tap **Unlock**. The app should say "You're on Chalkline Max now", and in Polar the same subscription should now show the Max product.
6. **Test a failed renewal** (optional; it takes a week): buy a **Pro Weekly** plan in the sandbox with Stripe's test card `4000 0000 0000 0341`, which is accepted at checkout but every later charge fails. When the week is up, the app should switch to Free and show the "payment didn't go through" message. Tap **Update payment method**, put in `4242 4242 4242 4242`, and Pro should come back. In the sandbox you can also open the subscription in Polar and revoke it: the app should go to Free.
7. When it works, swap the Cloudflare values back to the **live** links, live webhook secret, live access token and live Max product IDs, and **delete `POLAR_API_BASE`**.

## Part 7. Switching on protection and limits (after the test works)

The app already enforces the plan limits by itself. This part makes the worker enforce them too, so someone who tampers with the app still can't get past them or run up your bill.

1. In Cloudflare, add a **Text** variable `ENFORCE_AUTH` and set it to `log`.
   - For a day, check the worker's **Logs** for "would block" lines. They show what would have been refused, without refusing anything.
   - Paste me any that look wrong.
2. Then change `ENFORCE_AUTH` to `on`. From then on, only signed-in people can use the AI, and the worker holds every plan to its limits:

   | | Free | Pro | Max |
   |---|---|---|---|
   | Lesson time a day | 20 min (shown as "daily limit") | 2 hours (shown as "much more") | no limit |
   | AI quizzes / exam papers a day | 3 | no limit | no limit |
   | AI flashcard runs a day | 3 | no limit | no limit |
   | Other AI calls a day (Assistant, AI notes, Quick solve, planner) | 150 | 1,500 | no limit |
   | New AI pictures a day (saved ones are free and don't count) | 1 | 20 | 20 |
   | Voice clips a day | 300 | 3,000 | no limit |

   - The worker gives lesson time a little leeway (about 25% plus 2 minutes), so honest students always see the app's own upgrade screen first.
   - Days follow the student's own midnight.
   - Everyone, Max included, is limited to 90 AI calls a minute, so a script can't run up your bill.
3. To keep the sign-in check but switch the limits off, add a **Text** variable `PLAN_LIMITS` set to `off`.
