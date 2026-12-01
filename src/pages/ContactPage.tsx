import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactPage: React.FC = () => {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send message', 'error');
      } else {
        setSent(true);
        setName('');
        setPhone('');
        setEmail('');
        setSubject('');
        setMessage('');
        showToast('Inquiry submitted successfully');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const mapQuery = encodeURIComponent('Jamia Millia College Malir Karachi');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D94B2B] mb-1.5">Get in Touch</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#141619]">Contact M.R.M Store</h1>
        <p className="text-sm text-[#5A616A] mt-2">
          Questions about bulk school stationery, sports team orders, toys, or cosmetics? Send us a message or visit our
          Malir shop.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details + Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E2DA] rounded-xl p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-[#D94B2B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#141619]">Shop Address</h2>
                <p className="text-sm text-[#3A4047] mt-0.5">{settings.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone className="w-5 h-5 text-[#D94B2B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#141619]">Phone & WhatsApp</h2>
                <a href={`tel:${settings.phone}`} className="text-sm text-[#3A4047] hover:text-[#D94B2B] tabular-nums">
                  {settings.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-[#D94B2B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#141619]">Email</h2>
                <a href={`mailto:${settings.email}`} className="text-sm text-[#3A4047] hover:text-[#D94B2B]">
                  {settings.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-[#D94B2B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-[#141619]">Business Hours</h2>
                <p className="text-sm text-[#3A4047] mt-0.5">{settings.businessHours}</p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-xl overflow-hidden">
            <iframe
              title="M.R.M Store Malir Karachi Location"
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-64 border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#E6E2DA] rounded-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#141619] mb-5">Send an Inquiry</h2>
          {sent && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800">
              Thank you. Your message has been saved and our team will respond shortly.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A4047] mb-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry / Bulk quote"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3A4047] mb-1">Message *</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we assist you?"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-md"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#141619] hover:bg-[#D94B2B] text-white text-sm font-semibold rounded-md transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
