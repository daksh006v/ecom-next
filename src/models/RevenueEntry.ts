import mongoose, { Schema, Model, Document, Types } from "mongoose";

export type RevenueType = "SALE" | "REFUND";

export interface IRevenueEntry extends Document {
  order: Types.ObjectId;
  type: RevenueType;
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
  },
  { timestamps: true }
);

revenueEntrySchema.index({ createdAt: -1 });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);
