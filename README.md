# Judge.me → Yotpo Email Bridge

Receives Judge.me review-request webhooks, verifies the HMAC, then sends a Yotpo custom event with the review URL so you can insert it in Yotpo email templates.

## Setup

1. Clone the repo, then run `npm i`.

2. Copy `.env.example` to `.env` and set values.

3. Start the server with `npm run dev`.

4. Expose your local port with `ngrok http 3000` and set the webhook URL in Judge.me.

5. Create the Yotpo flow and insert `{{ event.properties.review_url }}` in your email template.

## Notes

- If review URL missing, add a lookup step to Judge.me's API.
- Handle duplicates if needed.
