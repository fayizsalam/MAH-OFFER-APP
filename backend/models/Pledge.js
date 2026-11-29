import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    receiptNo: { type: String, required: true },
    date: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    mode: {
      type: String,
      enum: ['Cash', 'UPI / QR', 'Bank Transfer', 'Cheque'],
      default: 'Cash',
    },
    notes: { type: String, default: '' },
  },
  { _id: true }
);

const pledgeSchema = new mongoose.Schema(
  {
    offerDate: { type: String, required: true },
    donorName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    offerAmount: { type: Number, required: true, min: 1 },
    duration: {
      type: String,
      enum: ['One-time', '3 Months', '6 Months', '12 Months', 'Custom'],
      default: 'One-time',
    },
    dueDate: { type: String, required: true },
    receivedAmount: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '' },
    payments: [paymentSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

pledgeSchema.virtual('balanceAmount').get(function () {
  return Math.max(0, this.offerAmount - this.receivedAmount);
});

pledgeSchema.virtual('status').get(function () {
  const balance = Math.max(0, this.offerAmount - this.receivedAmount);
  if (balance === 0) return 'Paid';

  const today = new Date().toISOString().split('T')[0];
  if (this.dueDate && this.dueDate < today) return 'Overdue';
  if (this.receivedAmount > 0) return 'Partial';
  return 'Pending';
});

const Pledge = mongoose.model('Pledge', pledgeSchema);
export default Pledge;
