import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('masjid_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const seedUsers = () => API.post('/auth/seed');
export const loginCommittee = (credentials) => API.post('/auth/login', credentials);
export const fetchCurrentUser = () => API.get('/auth/me');

export const fetchPledges = () => API.get('/pledges');
export const createPledge = (data) => API.post('/pledges', data);
export const updatePledge = (id, data) => API.put(`/pledges/${id}`, data);
export const addInstallment = (id, data) => API.post(`/pledges/${id}/payments`, data);
export const deletePledge = (id) => API.delete(`/pledges/${id}`);

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

// Formats Indian mobile numbers (e.g. 9876543210 -> 919876543210) and builds a pre-filled WhatsApp reminder link
export const buildWhatsAppReminderUrl = (pledge) => {
  const digits = (pledge.mobile || '').replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;

  const message =
    `Assalamu Alaikum ${pledge.donorName},\n\n` +
    `Warm greetings from the *Masjid Extension Committee*. ` +
    `This is a polite reminder regarding your Masjid Extension pledge:\n` +
    `• Total Offer: ${formatINR(pledge.offerAmount)}\n` +
    `• Received So Far: ${formatINR(pledge.receivedAmount)}\n` +
    `• *Pending Balance: ${formatINR(pledge.balanceAmount)}*\n` +
    `• Due Date: ${pledge.dueDate}\n\n` +
    `JazakAllahu Khair for your generous support.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};