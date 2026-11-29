import express from 'express';
import Pledge from '../models/Pledge.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  getPledges,
  createPledge,
  updatePledge,
  deletePledge,
  addInstallmentPayment,
} from '../controllers/pledgeController.js';

const router = express.Router();

router.get('/', protect, authorizeRoles('admin', 'viewer'), getPledges);
router.post('/', protect, authorizeRoles('admin'), createPledge);
router.put('/:id', protect, authorizeRoles('admin'), updatePledge);
router.patch('/:id', protect, authorizeRoles('admin'), updatePledge);
router.delete('/:id', protect, authorizeRoles('admin'), deletePledge);
router.post('/:id/payments', protect, authorizeRoles('admin'), addInstallmentPayment);

router.patch(
  '/:pledgeId/payments/:paymentId/receipt',
  // protect,
  // adminOnly,
  async (req, res) => {
    try {
      const { pledgeId, paymentId } = req.params;
      const nextReceipt = String(
        req.body?.receiptNo ?? req.body?.receiptNumber ?? ''
      ).trim();

      if (!nextReceipt) {
        return res.status(400).json({ message: 'Receipt number is required.' });
      }

      const pledge = await Pledge.findById(pledgeId);
      if (!pledge) {
        return res.status(404).json({ message: 'Pledge not found.' });
      }

      const payment = Array.isArray(pledge.payments)
        ? pledge.payments.id(paymentId)
        : null;

      if (!payment) {
        return res.status(404).json({ message: 'Installment payment not found.' });
      }

      payment.receiptNo = nextReceipt;
      if ('receiptNumber' in payment) {
        payment.receiptNumber = nextReceipt;
      }

      await pledge.save();

      return res.json({
        message: 'Receipt number updated.',
        pledge,
        payment,
      });
    } catch (err) {
      return res.status(500).json({
        message: err.message || 'Failed to update receipt number.',
      });
    }
  }
);

export default router;