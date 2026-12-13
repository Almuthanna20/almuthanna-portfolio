import React, { useState } from 'react';
import { ArrowUpRight, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { getLocalized } from '../utils/formatters';
import { submitContactMessage } from '../services/portfolioService';
import { SeoHead } from '../components/SeoHead';
import { RevealBlock } from '../components/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, settings } = usePortfolio();
  const { notify } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      notify('Please fill out a valid name, email, and message (at least 10 characters).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message, honeypot });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      notify(t.contact.success, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <>
      <SeoHead
        title={`${t.contact.title} — ${getLocalized(settings.siteTitle, lang)}`}
        description={t.contact.subtitle}
      />

      <section className="ed-subpage-hero">
        <div className="ed-container">
          <p className="ed-eyebrow">{t.contact.eyebrow}</p>
          <h1 className="ed-subpage-title">{t.contact.title}</h1>
          <p className="ed-subpage-subtitle">{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="ed-section">
        <div className="ed-container">
          <div className="ed-contact-spread">
            <RevealBlock>
              {sent && <p className="ed-contact-sent-note">{t.contact.success}</p>}

              <form onSubmit={handleSubmit} className="ed-underline-form">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }}
                />

                <div className="ed-underline-row">
                  <div className="ed-underline-field">
                    <label htmlFor="contact-name">{t.contact.name}</label>
                    <input
                      id="contact-name"
                      className="ed-underline-input"
                      required
                      minLength={2}
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="ed-underline-field">
                    <label htmlFor="contact-email">{t.contact.email}</label>
                    <input
                      id="contact-email"
                      type="email"
                      className="ed-underline-input"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="ed-underline-field">
                  <label htmlFor="contact-subject">{t.contact.subject}</label>
                  <input
                    id="contact-subject"
                    className="ed-underline-input"
                    required
                    minLength={2}
                    maxLength={160}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div className="ed-underline-field">
                  <label htmlFor="contact-message">{t.contact.message}</label>
                  <textarea
                    id="contact-message"
                    className="ed-underline-textarea"
                    required
                    minLength={10}
                    maxLength={4000}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn-editorial" disabled={submitting}>
                  <Send size={15} />
                  <span>{submitting ? t.contact.sending : t.contact.send}</span>
                </button>
              </form>
            </RevealBlock>

            <RevealBlock delay={0.08}>
              <div className="ed-contact-directory">
                <p className="ed-eyebrow">{t.contact.directChannels}</p>

                <div className="ed-contact-direct-actions">
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn-editorial">
                    <MessageCircle size={16} />
                    <span>{t.contact.whatsappBtn}</span>
                  </a>
                  <a href={`mailto:${profile.email}`} className="editorial-text-link">
                    <Mail size={15} />
                    <span>{profile.email}</span>
                  </a>
                </div>

                {profile.phones.length > 0 && (
                  <div className="ed-contact-block">
                    <div className="ed-footer-col-title">{t.contact.phonesTitle}</div>
                    <div className="ed-contact-phones">
                      {profile.phones.map((phone) => (
                        <a key={phone} href={`tel:${phone.replace(/\s+/g, '')}`}>
                          <Phone size={14} color="var(--color-accent)" />
                          <span dir="ltr">{phone}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="ed-contact-block">
                  <div className="ed-footer-col-title">{t.contact.socialTitle}</div>
                  <div className="ed-footer-socials">
                    {profile.socialLinks.map((soc) => (
                      <a key={soc.id} href={soc.url} target="_blank" rel="noreferrer">
                        <span>
                          {soc.platform} / {soc.label}
                        </span>
                        <ArrowUpRight size={13} />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>
    </>
  );
};
