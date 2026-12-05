import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IWebhookEvent extends Document {
  gateway: "razorpay" | "cashfree";
  eventId: string;
  eventType: string;
  signatureVerified: boolean;
  payload: unknown;
  processedAt: Date;
}

const WebhookEventSchema = new Schema<IWebhookEvent>(
  {
    gateway: { type: String, enum: ["razorpay", "cashfree"], required: true },
    eventId: { type: String, required: true },
    eventType: { type: String, required: true },
    signatureVerified: { type: Boolean, required: true },
    payload: { type: Schema.Types.Mixed },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

WebhookEventSchema.index({ gateway: 1, eventId: 1 }, { unique: true });

export const WebhookEvent: Model<IWebhookEvent> =
  mongoose.models.WebhookEvent || mongoose.model<IWebhookEvent>("WebhookEvent", WebhookEventSchema);
