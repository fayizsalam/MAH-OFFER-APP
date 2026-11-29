import Pledge from '../models/Pledge.js';

const generateReceiptNo = () =>
  `MSJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

// @desc    Get all pledges
// @route   GET /api/pledges
export const getPledges = async (req, res) => {
  try {
    const pledges = await Pledge.find().sort({ createdAt: -1 });
    res.status(200).json(pledges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new pledge/offer
// @route   POST /api/pledges
export const createPledge = async (req, res) => {
  try {
    const {
      offerDate,
      donorName,
      mobile,
      offerAmount,
      duration,
      dueDate,
      receivedAmount = 0,
      paymentMode = 'Cash',
      notes = '',
    } = req.body;

    const initialPayments = [];
    if (Number(receivedAmount) > 0) {
      initialPayments.push({
        receiptNo: generateReceiptNo(),
        date: offerDate,
        amount: Number(receivedAmount),
        mode: paymentMode,
        notes: 'Initial contribution at time of pledge',
      });
    }

    const pledge = await Pledge.create({
      offerDate,
      donorName,
      mobile,
      offerAmount: Number(offerAmount),
      duration,
      dueDate,
      receivedAmount: Number(receivedAmount),
      notes,
      payments: initialPayments,
    });

    res.status(201).json(pledge);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update donor pledge details
// @route   PUT /api/pledges/:id
export const updatePledge = async (req, res) => {
  try {
    const pledge = await Pledge.findById(req.params.id);
    if (!pledge) return res.status(404).json({ message: 'Pledge record not found' });

    const { offerDate, donorName, mobile, offerAmount, duration, dueDate, notes } = req.body;

    pledge.offerDate = offerDate ?? pledge.offerDate;
    pledge.donorName = donorName ?? pledge.donorName;
    pledge.mobile = mobile ?? pledge.mobile;
    pledge.offerAmount = offerAmount !== undefined ? Number(offerAmount) : pledge.offerAmount;
    pledge.duration = duration ?? pledge.duration;
    pledge.dueDate = dueDate ?? pledge.dueDate;
    pledge.notes = notes ?? pledge.notes;

    const updated = await pledge.save();
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


// @desc    Delete a pledge record
// @route   DELETE /api/pledges/:id
export const deletePledge = async (req, res) => {
  try {
    const pledge = await Pledge.findById(req.params.id);
    if (!pledge) return res.status(404).json({ message: 'Pledge record not found' });

    await pledge.deleteOne();
    res.status(200).json({ message: 'Pledge deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addInstallmentPayment = async (req, res) => {
  try {
    const pledge = await Pledge.findById(req.params.id);
    if (!pledge) return res.status(404).json({ message: 'Pledge record not found' });

    const { amount, date, mode = 'Cash', notes = '' } = req.body;
    const payAmount = Number(amount);

    if (!payAmount || payAmount <= 0) {
      return res.status(400).json({ message: 'Valid payment amount is required' });
    }

    const remaining = Math.max(0, pledge.offerAmount - pledge.receivedAmount);
    if (payAmount > remaining) {
      return res
        .status(400)
        .json({ message: `Amount exceeds remaining balance of ₹${remaining}` });
    }

    pledge.payments.push({
      receiptNo: generateReceiptNo(),
      date: date || new Date().toISOString().split('T')[0],
      amount: payAmount,
      mode,
      notes,
    });

    pledge.receivedAmount += payAmount;
    const updated = await pledge.save();
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const addInstallment = addInstallmentPayment;