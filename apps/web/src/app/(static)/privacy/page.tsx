import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Learn how OpenHire collects, uses, and protects your personal data, including your GDPR and CCPA rights.',
  alternates: {
    canonical: 'https://example.com/privacy',
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0e14', color: '#dfe2eb' }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-5"
            style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}>
            LEGAL
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Privacy Policy
          </h1>
          <p className="text-slate-400 text-sm">Last updated: March 2026</p>
          <p className="text-slate-400 mt-4 leading-relaxed">
            OpenHire, Inc. ("<strong className="text-white">OpenHire</strong>," "<strong className="text-white">we</strong>," "<strong className="text-white">us</strong>," or "<strong className="text-white">our</strong>") operates the platform at <a href="https://example.com" className="underline" style={{ color: '#00E5FF' }}>example.com</a>. This Privacy Policy describes how we collect, use, disclose, and safeguard your information when you use our platform.
          </p>
        </div>

        <div className="space-y-10 text-sm leading-relaxed text-slate-300">

          {/* 1. Data Collected */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>1. Information We Collect</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-white mb-2">1.1 Information You Provide Directly</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>Account registration data: first name, last name, email address, password</li>
                  <li>Profile data: professional title, biography, skills, work history, education</li>
                  <li>Resume/CV files you upload (PDF, DOCX, and similar formats)</li>
                  <li>Contact information: phone number, address (optional)</li>
                  <li>Payment details: billing address, card metadata (card number processed by Stripe — we do not store raw card data)</li>
                  <li>Communications: messages you send to other users or our support team</li>
                  <li>Content you submit: job postings, application materials, reviews, feedback</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">1.2 Information Collected Automatically</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>Usage data: pages visited, features used, clicks, search queries, time on site</li>
                  <li>Device and technical data: IP address, browser type, operating system, device identifiers</li>
                  <li>Cookies and similar tracking technologies (see Section 6)</li>
                  <li>Log data: server logs, error reports, performance metrics</li>
                  <li>Location data: approximate geographic location derived from IP address</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">1.3 Information from Third Parties</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-400">
                  <li>OAuth providers (Google, LinkedIn): name, email, profile photo when you sign in via these services</li>
                  <li>Payment processors (Stripe): transaction status, billing confirmations</li>
                  <li>Public professional data you import (LinkedIn profile with your explicit consent)</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 2. How We Use */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>2. How We Use Your Information</h2>
            <p className="text-slate-400 mb-3">We use the information we collect for the following purposes:</p>
            <ul className="list-disc list-inside space-y-2 text-slate-400">
              <li><strong className="text-slate-300">Platform operation:</strong> creating and managing your account, processing applications, facilitating interviews and offers</li>
              <li><strong className="text-slate-300">AI-powered job matching:</strong> your profile, skills, and preferences are processed by our AI systems to generate job recommendations and candidate rankings</li>
              <li><strong className="text-slate-300">Resume processing:</strong> uploaded resumes are parsed and stored to power ATS compatibility checks and recruiter searches</li>
              <li><strong className="text-slate-300">Communications:</strong> transactional emails (account confirmations, application updates), platform notifications, and — with your consent — marketing communications</li>
              <li><strong className="text-slate-300">Payments:</strong> processing subscription fees and refunds via Stripe</li>
              <li><strong className="text-slate-300">Safety and fraud prevention:</strong> verifying identities, detecting abuse, enforcing our Terms of Service</li>
              <li><strong className="text-slate-300">Product improvement:</strong> analytics, A/B testing, and feature development</li>
              <li><strong className="text-slate-300">Legal compliance:</strong> responding to lawful requests and complying with applicable regulations</li>
            </ul>
          </section>

          {/* 3. Third-Party Sharing */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>3. Third-Party Sharing and Disclosure</h2>
            <p className="text-slate-400 mb-3">We do not sell your personal information. We share data only in the following circumstances:</p>
            <div className="space-y-3">
              <div className="rounded-xl p-4" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold text-white mb-2">Service Providers</h3>
                <p className="text-slate-400 text-xs">We engage the following third-party processors who handle data on our behalf:</p>
                <ul className="list-disc list-inside mt-2 space-y-1 text-slate-400 text-xs">
                  <li><strong className="text-slate-300">Stripe</strong> — payment processing and billing management</li>
                  <li><strong className="text-slate-300">Google Analytics</strong> — usage analytics and product telemetry (when enabled)</li>
                  <li><strong className="text-slate-300">Resend / SendGrid</strong> — transactional and marketing email delivery</li>
                  <li><strong className="text-slate-300">Railway / AWS</strong> — cloud infrastructure and data hosting</li>
                  <li><strong className="text-slate-300">OpenAI / Anthropic</strong> — AI processing for resume analysis, job matching, and content generation</li>
                </ul>
              </div>
              <div className="rounded-xl p-4" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold text-white mb-2">Recruiter Access</h3>
                <p className="text-slate-400 text-xs">When you apply to a job or make your profile searchable, your profile information, resume, and application materials are shared with the relevant recruiter or employer.</p>
              </div>
              <div className="rounded-xl p-4" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold text-white mb-2">Legal Requirements</h3>
                <p className="text-slate-400 text-xs">We may disclose data when required by law, subpoena, court order, or when we believe disclosure is necessary to protect rights, safety, or to respond to a government request.</p>
              </div>
              <div className="rounded-xl p-4" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                <h3 className="font-semibold text-white mb-2">Business Transfers</h3>
                <p className="text-slate-400 text-xs">In the event of a merger, acquisition, or sale of assets, your data may be transferred. You will be notified via email and a prominent notice on our platform prior to any such transfer.</p>
              </div>
            </div>
          </section>

          {/* 4. AI Processing */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>4. AI Processing Disclosure</h2>
            <p className="text-slate-400">Your resume, profile data, and application materials may be processed by artificial intelligence systems to generate job recommendations, resume quality scores, candidate rankings, and career guidance. AI outputs are not final decisions — human review is always possible. You may opt out of AI-enhanced features in your account settings without losing access to the core platform.</p>
          </section>

          {/* 5. Cookie Policy */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>5. Cookies and Tracking Technologies</h2>
            <p className="text-slate-400 mb-3">We use the following categories of cookies:</p>
            <div className="space-y-2">
              {[
                { type: 'Essential', desc: 'Required for platform functionality (authentication tokens, session management). Cannot be disabled.' },
                { type: 'Analytics', desc: 'Help us understand how users interact with the platform (Google Analytics, Mixpanel). Can be disabled.' },
                { type: 'Preference', desc: 'Remember your settings, language, and UI preferences. Can be disabled.' },
                { type: 'Marketing', desc: 'Used to track effectiveness of campaigns and deliver relevant ads. Can be disabled.' },
              ].map(c => (
                <div key={c.type} className="rounded-xl p-3 flex gap-3" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-xs font-bold flex-shrink-0 mt-0.5" style={{ color: '#00E5FF' }}>{c.type}</span>
                  <span className="text-xs text-slate-400">{c.desc}</span>
                </div>
              ))}
            </div>
            <p className="text-slate-400 mt-3 text-xs">You can manage cookie preferences through your browser settings or our cookie preference center. Opting out of analytics cookies does not affect platform functionality.</p>
          </section>

          {/* 6. GDPR Rights */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>6. Your Rights (GDPR — EEA/UK Users)</h2>
            <p className="text-slate-400 mb-3">If you are located in the European Economic Area or United Kingdom, you have the following rights under the General Data Protection Regulation (GDPR):</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { right: 'Right of Access', desc: 'Request a copy of all personal data we hold about you.' },
                { right: 'Right of Rectification', desc: 'Correct inaccurate or incomplete personal data.' },
                { right: 'Right to Erasure ("Right to be Forgotten")', desc: 'Request deletion of your personal data, subject to legal obligations.' },
                { right: 'Right to Data Portability', desc: 'Receive your data in a machine-readable format (JSON/CSV).' },
                { right: 'Right to Object', desc: 'Object to processing for direct marketing or legitimate interest purposes.' },
                { right: 'Right to Restrict Processing', desc: 'Request temporary restriction of processing while a dispute is resolved.' },
              ].map(r => (
                <div key={r.right} className="rounded-xl p-3" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-xs font-semibold text-white mb-1">{r.right}</p>
                  <p className="text-xs text-slate-400">{r.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-slate-400 mt-3 text-xs">To exercise any of these rights, contact us at <a href="mailto:privacy@example.com" style={{ color: '#00E5FF' }}>privacy@example.com</a>. We will respond within 30 days. Our legal basis for processing is: consent (marketing), contract performance (platform services), legitimate interest (security/analytics), and legal obligation (compliance).</p>
          </section>

          {/* 7. CCPA */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>7. California Privacy Rights (CCPA)</h2>
            <p className="text-slate-400 mb-3">If you are a California resident, the California Consumer Privacy Act (CCPA) provides you additional rights:</p>
            <ul className="list-disc list-inside space-y-1 text-slate-400">
              <li><strong className="text-slate-300">Right to Know:</strong> Request disclosure of the categories and specific pieces of personal information we have collected in the past 12 months</li>
              <li><strong className="text-slate-300">Right to Delete:</strong> Request deletion of personal information, subject to certain exceptions</li>
              <li><strong className="text-slate-300">Right to Opt-Out of Sale:</strong> We do not sell personal information. You may still submit a "Do Not Sell My Personal Information" request at <a href="mailto:privacy@example.com" style={{ color: '#00E5FF' }}>privacy@example.com</a></li>
              <li><strong className="text-slate-300">Right to Non-Discrimination:</strong> We will not discriminate against you for exercising any of the rights described above</li>
            </ul>
          </section>

          {/* 8. Data Retention */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>8. Data Retention</h2>
            <div className="space-y-2">
              {[
                { type: 'Active account data', period: 'Retained for the duration of your account plus 90 days after deletion request' },
                { type: 'Application and resume data', period: '24 months from last activity, then deleted or anonymized' },
                { type: 'Financial records', period: '7 years (required by U.S. tax law)' },
                { type: 'Communication logs', period: '12 months' },
                { type: 'Analytics data', period: '26 months (anonymized after 6 months)' },
                { type: 'Legal hold data', period: 'Retained for the duration of any pending legal matter' },
              ].map(r => (
                <div key={r.type} className="flex justify-between gap-4 rounded-xl p-3" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span className="text-xs font-semibold text-slate-300">{r.type}</span>
                  <span className="text-xs text-slate-400 text-right">{r.period}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 9. Data Security */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>9. Data Security</h2>
            <p className="text-slate-400">We implement industry-standard security measures including TLS/HTTPS encryption in transit, AES-256 encryption at rest, access controls and role-based permissions, regular security audits, and two-factor authentication options. No system is 100% secure. We maintain an incident response plan and will notify affected users within 72 hours of discovering a data breach that poses a risk to your rights and freedoms, as required by GDPR.</p>
          </section>

          {/* 10. International Transfers */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>10. International Data Transfers</h2>
            <p className="text-slate-400">Our servers are located in the United States. If you are located outside the U.S., your information may be transferred to, stored, and processed in the U.S. where our cloud infrastructure is hosted. For EEA/UK transfers, we rely on Standard Contractual Clauses (SCCs) approved by the European Commission as the legal mechanism for such transfers.</p>
          </section>

          {/* 11. Children */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>11. Children's Privacy</h2>
            <p className="text-slate-400">OpenHire is not directed to individuals under 16 years of age. We do not knowingly collect personal information from children. If we learn that we have inadvertently collected data from a child under 16, we will delete that information promptly. If you believe we have collected such data, contact us at <a href="mailto:privacy@example.com" style={{ color: '#00E5FF' }}>privacy@example.com</a>.</p>
          </section>

          {/* 12. Changes */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>12. Changes to This Policy</h2>
            <p className="text-slate-400">We may update this Privacy Policy periodically. When we make material changes, we will notify you by email and post a prominent notice on our platform at least 30 days before changes take effect. Continued use of the platform after the effective date constitutes acceptance of the updated policy.</p>
          </section>

          {/* 13. Contact */}
          <section>
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>13. Contact Us</h2>
            <div className="rounded-xl p-5" style={{ backgroundColor: '#1c2026', border: '1px solid rgba(0,229,255,0.15)' }}>
              <p className="text-slate-400 mb-3">For privacy-related requests, questions, or concerns:</p>
              <ul className="space-y-2 text-sm">
                <li className="text-slate-300"><strong className="text-white">Privacy Team:</strong> <a href="mailto:privacy@example.com" style={{ color: '#00E5FF' }}>privacy@example.com</a></li>
                <li className="text-slate-300"><strong className="text-white">General Support:</strong> <a href="mailto:support@example.com" style={{ color: '#00E5FF' }}>support@example.com</a></li>
                <li className="text-slate-300"><strong className="text-white">Legal:</strong> <a href="mailto:legal@example.com" style={{ color: '#00E5FF' }}>legal@example.com</a></li>
              </ul>
              <p className="text-slate-500 text-xs mt-3">We aim to respond to all privacy requests within 30 days. For urgent matters, please mark your email subject line "URGENT — Privacy Request."</p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
