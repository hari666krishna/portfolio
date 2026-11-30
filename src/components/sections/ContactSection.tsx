import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';
import type { Profile } from '../../types/portfolio';
import { safeHref, submitContactForm } from '../../lib/api';
import { MagneticButton } from '../ui/MagneticButton';
import { Reveal } from '../ui/Reveal';
import { SocialIconLinks } from '../ui/SocialIconLinks';

interface ContactSectionProps {
  profile: Profile;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ profile }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a brief subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-16 bg-[#191919]/45 py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Info Column */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="font-mono text-xs text-[var(--color-accent)]">10. Correspondence</p>
                <h2
                  className="mt-3 font-serif text-3xl font-normal tracking-tight text-[#F4F0E8] sm:text-4xl lg:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Contact
                </h2>
                <p className="mt-5 text-sm leading-[1.75] text-[#A3A3A3] sm:mt-6 sm:text-base">
                  For AI/ML internships, collaborative research, engineering opportunities, or
                  technical correspondence, write directly below.
                </p>

                <div className="mt-8 border-t border-[#343434] pt-6 sm:mt-10">
                  <p className="font-mono text-xs text-[#A3A3A3]">Direct Email</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-2 inline-flex max-w-full items-center gap-2 font-serif text-base text-[#F4F0E8] transition-colors hover:text-[var(--color-accent)] sm:text-xl"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                    <span className="break-all">{profile.email}</span>
                  </a>
                </div>

                <div className="mt-8 border-t border-[#343434] pt-6">
                  <p className="font-mono text-xs text-[#A3A3A3]">Elsewhere</p>
                  <SocialIconLinks profile={profile} className="mt-3" />
                  {safeHref(profile.websiteUrl) && (
                    <a
                      href={safeHref(profile.websiteUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-mono text-[#A3A3A3] transition-colors hover:text-[var(--color-accent)]"
                    >
                      <span>Website</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Validated Contact Form */}
            <div className="lg:col-span-7">
              <div className="border border-[#343434] bg-[#1E1E1E] p-5 sm:p-8 lg:p-10">
                {submitted ? (
                  <div className="py-10 text-center">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--color-accent)]" />
                    <h3 className="mt-4 font-serif text-2xl text-[#F4F0E8]">
                      Correspondence Received
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A3A3A3]">
                      Thank you for reaching out. Your note has been recorded securely and I will
                      reply within two business days.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-6 border border-[#343434] px-5 py-2.5 text-xs font-medium text-[#F4F0E8] transition-colors hover:border-[var(--color-accent)]"
                    >
                      Send Another Note
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block font-mono text-xs text-[#A3A3A3]"
                        >
                          Your Name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Clara Lin"
                          className="mt-2 h-11 w-full border border-[#343434] bg-[#101010] px-3.5 text-sm text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block font-mono text-xs text-[#A3A3A3]"
                        >
                          Email Address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="clara@studio.com"
                          className="mt-2 h-11 w-full border border-[#343434] bg-[#101010] px-3.5 text-sm text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block font-mono text-xs text-[#A3A3A3]"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Engineering leadership or architecture inquiry"
                        className="mt-2 h-11 w-full border border-[#343434] bg-[#101010] px-3.5 text-sm text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block font-mono text-xs text-[#A3A3A3]"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share context about your team, project scope, or timeline..."
                        className="mt-2 w-full resize-y border border-[#343434] bg-[#101010] px-3.5 py-3 text-sm leading-relaxed text-[#F4F0E8] placeholder-[#555555] focus:border-[var(--color-accent)] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="border border-red-800/70 bg-red-950/30 px-4 py-3 text-sm text-red-200"
                      >
                        {error}
                      </div>
                    )}

                    <MagneticButton className="w-full sm:w-auto">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[var(--color-accent)] px-7 text-sm font-medium text-[#101010] transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
                      >
                        <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </MagneticButton>
                  </form>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
