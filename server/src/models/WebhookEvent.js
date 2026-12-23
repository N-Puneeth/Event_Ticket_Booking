const mongoose = require('mongoose');

// Every payment webhook is stored before it is processed. The unique index on
// (provider, providerEventId) makes processing idempotent: if the provider
// retries a webhook we already have, the insert fails and we skip it.
const webhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, enum: ['razorpay'] },
    providerEventId: { type: String, required: true, maxlength: 200 },
    type: { type: String, required: true, maxlength: 100 },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['received', 'processed', 'failed'], default: 'received' },
    processedAt: { type: Date, default: null },
    error: { type: String, default: null, maxlength: 2000 },
  },
  { timestamps: true },
);

webhookEventSchema.index({ provider: 1, providerEventId: 1 }, { unique: true });

module.exports = mongoose.model('WebhookEvent', webhookEventSchema);
