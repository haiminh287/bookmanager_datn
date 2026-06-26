import mongoose, { Document, Schema, Types } from 'mongoose';

export type OrderStatus =
  | 'pending' // Cho xac nhan
  | 'confirmed' // Da xac nhan
  | 'shipping' // Dang giao
  | 'delivered' // Da giao (hoan thanh)
  | 'cancelled'; // Da huy

export type PaymentMethod = 'cod' | 'momo' | 'vnpay';
export type PaymentStatus = 'unpaid' | 'paid';

export interface IOrderItem {
  book: Types.ObjectId;
  title: string;
  image: string;
  price: number; // gia da giam tai thoi diem mua (1 cuon)
  quantity: number;
  reviewed: boolean; // user da danh gia cuon nay trong don chua
}

export interface IStatusHistory {
  status: OrderStatus;
  at: Date;
}

export interface IOrder extends Document {
  user: Types.ObjectId;
  code: string; // ma don hien thi cho user
  items: IOrderItem[];
  shipping: { name: string; phone: string; address: string; note?: string };
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  statusHistory: IStatusHistory[];
  cancelReason?: string;
  counted: boolean; // da cong vao soldCount chua (tranh dem trung)
}

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, required: true, unique: true },
    items: [
      {
        book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
        title: String,
        image: String,
        price: Number,
        quantity: Number,
        reviewed: { type: Boolean, default: false },
      },
    ],
    shipping: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      note: String,
    },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: String,
    shippingFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['cod', 'momo', 'vnpay'], default: 'cod' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
    statusHistory: [
      {
        status: String,
        at: { type: Date, default: Date.now },
      },
    ],
    cancelReason: String,
    counted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
