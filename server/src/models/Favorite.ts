import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IFavorite extends Document {
  user: Types.ObjectId;
  book: Types.ObjectId;
}

const favoriteSchema = new Schema<IFavorite>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ user: 1, book: 1 }, { unique: true });

export const Favorite = mongoose.model<IFavorite>('Favorite', favoriteSchema);
