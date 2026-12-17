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
4. Open each **Max** product and copy its **Product ID**. Paste the three IDs into Notes for now; they're needed in Part 4.

## Part 2. Polar: one checkout link per product

1. Open **Products → Checkout Links**, then tap **New link**.
2. Make six links, one per product. For the **Pro Weekly** link, also choose the $5 discount from Part 1.
3. In each link's settings, set the **success URL** to `https://tarlio02.github.io/chalklinev1/`. After paying, people come back to the app, and their plan switches on by itself within a few seconds.
4. Copy each link's URL (it starts with `https://buy.polar.sh/...`) into Notes, labelled with its plan.

## Part 3. Polar: the webhook

This is how Polar tells the worker that someone paid, renewed or cancelled.

1. Open **Settings → Webhooks**, then tap **Add endpoint**.
2. Fill it in like this:
   - **URL:** `https://api.takundamambudzi02.workers.dev/polar/webhook`
   - **Format:** **Raw**.
   - **Events:** tick `order.paid`, `subscription.created`, `subscription.active`, `subscription.updated`, `subscription.canceled` and `subscription.revoked`.
3. Save, then copy the endpoint's **secret** into Notes.
4. Open **Settings → General** and copy your **Organization ID** into Notes too. It's only used if you ever hand out license keys.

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
   | `POLAR_ORG_ID` | your Organization ID (optional) |

   If an old `POLAR_CHECKOUT_URL` is there, you can leave it. It's only used for a plan that has no link of its own.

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
5. When it works, swap the Cloudflare values back to the **live** links and the live webhook secret.

## Part 7. Switching on protection and limits (after the test works)

1. **Sign-in check:** in Cloudflare, add a **Text** variable `ENFORCE_AUTH`.
   - Set it to `log` first. Check the worker's **Logs** for a day for "would block" lines from real users.
   - Then change it to `on`. From then on, only signed-in people can use the AI.
2. **Usage limits:** they are switched off in the code (`LIMITS_ENABLED = false`). Ask me to turn them on when you're ready. With them on:

   | Plan | AI calls a day | Pictures a day | Voice clips a day |
   |---|---|---|---|
   | Free | 60 | 10 | 300 |
   | Pro | 1,500 | 100 | 3,000 |
   | Max | no daily cap | 100 | 3,000 |

   Everyone, Max included, is limited to 20 AI calls a minute, so a script can't run up your bill.
