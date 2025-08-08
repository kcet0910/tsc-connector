import express from 'express';
import dotenv from 'dotenv';
import { verifyJudgemeHmac } from './utils/verifyJudgeme.js';
import { sendCustomEvent } from './services/yotpoClient.js';

dotenv.config();

const app = express();

app.use('/webhooks/judgeme/*', express.raw({ type: '*/*' }));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/webhooks/judgeme/review-request', async (req, res) => {
  try {
    const secret = process.env.JUDGEME_WEBHOOK_SECRET;
    const signature = req.header('JUDGEME-HMAC-SHA256') || '';
    const raw = req.body;

    if (!verifyJudgemeHmac(signature, raw, secret)) {
      return res.status(401).send('Invalid signature');
    }

    const payload = JSON.parse(raw.toString());

    const email =
      payload?.customer?.email ||
      payload?.email ||
      payload?.order?.email ||
      null;

    const firstName =
      payload?.customer?.first_name ||
      payload?.first_name ||
      '';

    const reviewUrl =
      payload?.review_url ||
      payload?.links?.review_url ||
      payload?.review_request?.review_url ||
      null;

    const orderId =
      payload?.order_id ||
      payload?.order?.id ||
      null;

    const productTitle =
      payload?.product?.title ||
      payload?.line_item?.title ||
      null;

    const productHandle =
      payload?.product?.handle ||
      null;

    if (!email) {
      return res.status(200).send('No email in Judge.me payload');
    }

    const storeId = process.env.YOTPO_STORE_ID;
    const token = process.env.YOTPO_ACCESS_TOKEN;
    const eventName = process.env.YOTPO_EVENT_NAME || 'judge_me_review_request';

    await sendCustomEvent({
      storeId,
      token,
      eventName,
      customer: {
        email,
        first_name: firstName
      },
      properties: {
        review_url: reviewUrl,
        order_id: orderId,
        product_title: productTitle,
        product_handle: productHandle
      }
    });

    return res.sendStatus(200);
  } catch (err) {
    console.error('Webhook handler error:', err);
    return res.status(500).send('Server error');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`judgeme-to-yotpo listening on ${port}`);
});
