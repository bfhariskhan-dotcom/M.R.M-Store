import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitContactInquiry } from '../services/storeApi';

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
      await submitContactInquiry({ name, phone, email, subject, message });
      setSent(true);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Inquiry submitted successfully');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not send message', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const mapQuery = encodeURIComponent('Jamia Millia College Malir Karachi');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#EC4899] mb-1.5">Get in Touch</p>
        <h1 className="text-3xl sm:text-4xl font-bold mrm-gradient-text">Contact M.R.M Store</h1>
        <p className="text-sm text-[#5A616A] mt-2">
          Questions about bulk school stationery, sports team orders, toys, or cosmetics? Send us a message or visit our
          Malir shop.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details + Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
            <div className="h-1.5 mrm-rainbow-bar" />
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF512F] to-[#EC4899] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#141619]">Shop Address</h2>
                  <p className="text-sm text-[#3A4047] mt-0.5">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#0EA5E9] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#141619]">Phone & WhatsApp</h2>
                  <a href={`tel:${settings.phone}`} className="text-sm font-medium text-[#3A4047] hover:text-[#0EA5E9] tabular-nums">
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#141619]">Email</h2>
                  <a href={`mailto:${settings.email}`} className="text-sm font-medium text-[#3A4047] hover:text-[#8B5CF6]">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#EF4444] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#141619]">Business Hours</h2>
                  <p className="text-sm text-[#3A4047] mt-0.5">{settings.businessHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
            <iframe
              title="M.R.M Store Malir Karachi Location"
              src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-64 border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-[#E6E2DA] rounded-2xl overflow-hidden shadow-sm">
          <div className="h-1.5 mrm-rainbow-bar" />
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-bold mrm-gradient-text mb-5">Send an Inquiry</h2>
            {sent && (
              <div className="mb-5 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl text-sm text-emerald-800">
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
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A4047] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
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
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A4047] mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Order inquiry / Bulk quote"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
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
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DA] rounded-lg focus:outline-none focus:border-[#8B5CF6]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 mrm-btn-colorful text-sm font-semibold rounded-xl disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
