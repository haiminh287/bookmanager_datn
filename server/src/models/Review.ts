import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  book: Types.ObjectId;
  user: Types.ObjectId;
  order: Types.ObjectId;
  rating: number; // 1..5
  comment: string;
}

const reviewSchema = new Schema<IReview>(
  {
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
);

// Moi cuon trong moi don chi danh gia 1 lan
reviewSchema.index({ user: 1, book: 1, order: 1 }, { unique: true });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
