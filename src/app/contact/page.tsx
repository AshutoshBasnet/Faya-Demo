"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useFayaStore } from "@/context/FayaStoreContext";

interface ContactErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export default function ContactPage() {
  const { submitInquiry, pushToast } = useFayaStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) {
      next.subject = "Please enter a subject (at least 3 characters).";
    }
    if (message.trim().length < 15) {
      next.message = "Please write a message of at least 15 characters.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const saved = submitInquiry({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      subject: subject.trim(),
      message: message.trim(),
    });

    setSubmittedId(saved.id);
    setFullName("");
    setEmail("");
    setPhone("");
    setSubject("");
    setMessage("");
    pushToast({
      title: "Inquiry sent",
      description: "Saved in local demo storage and visible inside Admin CMS.",
      variant: "success",
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Office Information */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#eaf7ef] text-[#01923F] px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
              Get in Touch
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#062818]">
              Central Office
            </h1>
            <p className="text-sm sm:text-base text-[#5f6b7a] mt-3 leading-relaxed">
              Our head office is located in Dhangadhi, Kailali, serving as the
              operational hub for our civic accountability, health, education, and
              resilience programs across Sudurpashchim Province.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                icon: MapPin,
                title: "Office Address",
                value:
                  "Dhangadhi Sub-Metropolitan City-5, Kailali District, Sudurpashchim Province, Nepal",
              },
              {
                icon: Phone,
                title: "Phone Number",
                value: "+977-091-523162",
                href: "tel:+977091523162",
              },
              {
                icon: Mail,
                title: "Email Contact",
                value: "info@fayanepal.org",
                href: "mailto:info@fayanepal.org",
              },
              {
                icon: Clock,
                title: "Office Hours",
                value:
                  "Sunday – Friday: 9:00 AM – 5:00 PM (Closed on Saturdays and Public Holidays)",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl bg-white border border-[#dce6df] p-4"
              >
                <span className="w-10 h-10 rounded-xl bg-[#eaf7ef] text-[#01923F] flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#062818]">
                    {item.title}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-sm text-[#01923F] hover:underline break-all"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-sm text-[#5f6b7a] leading-relaxed">
                      {item.value}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#dce6df] bg-white">
            <img
              src="/images/social-audit-board.jpg"
              alt="FAYA Nepal public information board in the field"
              className="w-full h-44 object-cover"
            />
            <div className="p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#01923F]">
                Right to Information (RTI)
              </p>
              <p className="text-xs text-[#5f6b7a] mt-1 leading-relaxed">
                Citizens and partner municipalities may submit formal information
                requests or field feedback directly through the message form.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-[#dce6df] p-6 sm:p-8 shadow-sm">
            {submittedId ? (
              <div
                className="py-10 text-center space-y-3"
                data-testid="contact-success"
              >
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h2 className="font-display text-2xl font-bold text-[#062818]">
                  Thank you for reaching out!
                </h2>
                <p className="text-sm text-[#5f6b7a] max-w-md mx-auto leading-relaxed">
                  Your message has been logged (Ref:{" "}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                    {submittedId}
                  </code>
                  ). Our team can view and mark it resolved inside the{" "}
                  <strong>Admin CMS</strong> under <em>Contact Inquiries</em>.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="mt-2 inline-flex items-center justify-center rounded-xl bg-[#01923F] hover:bg-[#017031] text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#062818]">
                    Send a Message
                  </h2>
                  <p className="text-sm text-[#5f6b7a] mt-1">
                    Questions about programs, partnership opportunities, RTI
                    disclosures, or careers? Fill in the form below.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Ram Bahadur"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g., ram@example.com"
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-600 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-semibold text-slate-700 mb-1.5"
                    >
                      Phone Number <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+977-98XXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Inquiry about..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none"
                  />
                  {errors.subject && (
                    <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-slate-700 mb-1.5"
                  >
                    Your Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here (minimum 15 characters)..."
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-[#062818] focus:border-[#01923F] focus:ring-2 focus:ring-[#01923F]/20 outline-none resize-y"
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-600 mt-1">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-[#01923F] hover:bg-[#017031] text-white font-semibold py-3 px-6 text-sm shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
