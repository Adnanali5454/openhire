import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Read the OpenHire Terms of Service. Understand your rights, obligations, subscription billing terms, refund policy, and how our AI-powered platform works.',
  openGraph: {
    title: 'Terms of Service | OpenHire',
    description: 'Read the OpenHire Terms of Service covering platform use, billing, refund policy, AI processing, and your legal rights.',
    url: 'https://example.com/terms',
    siteName: 'OpenHire',
    type: 'website',
  },
  alternates: {
    canonical: 'https://example.com/terms',
  },
};

export default function TermsPage() {
  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: (
        <>
          <p>
            By accessing or using OpenHire ("the Platform", "we", "us", or "our") — available at example.com
            and any associated mobile applications or services — you ("User", "you") agree to be bound by these Terms
            of Service ("Terms"), our Privacy Policy, and any additional terms applicable to specific features of the
            Platform.
          </p>
          <p className="mt-3">
            If you are accessing the Platform on behalf of an organization, you represent and warrant that you have
            the authority to bind that organization to these Terms. If you do not agree to these Terms, you must
            discontinue use of the Platform immediately.
          </p>
          <p className="mt-3">
            We reserve the right to update these Terms at any time. Continued use of the Platform after any changes
            constitutes your acceptance of the revised Terms. We will notify registered users of material changes
            via email or an in-platform notice.
          </p>
        </>
      ),
    },
    {
      id: 'accounts',
      title: '2. User Accounts and Eligibility',
      content: (
        <>
          <p>
            To access core features of OpenHire, you must register for an account. You agree to provide accurate,
            current, and complete information and to keep your account information updated. You are responsible for
            maintaining the confidentiality of your login credentials and for all activity that occurs under your account.
          </p>
          <p className="mt-3">
            You must be at least 18 years of age to create an account. By registering, you represent that you meet
            this requirement. The Platform is not directed to individuals under the age of 18.
          </p>
          <p className="mt-3">
            You may not create more than one personal account without our prior written consent. Accounts registered
            by automated means, bots, or on behalf of third parties without authorization are prohibited.
          </p>
        </>
      ),
    },
    {
      id: 'ugc',
      title: '3. User-Generated Content and Intellectual Property',
      content: (
        <>
          <p>
            <strong className="text-white">You retain ownership of your content.</strong> Any content you submit,
            upload, or otherwise make available on the Platform — including resumes, cover letters, job postings,
            profile information, messages, and portfolio materials ("User Content") — remains your intellectual
            property. You are solely responsible for ensuring that your User Content does not infringe on any
            third-party rights.
          </p>
          <p className="mt-3">
            By submitting User Content to the Platform, you grant OpenHire a non-exclusive, worldwide,
            royalty-free, sublicensable license to host, store, transmit, display, reproduce, and process your
            User Content solely for the purpose of operating, improving, and providing the Platform's services.
            This license terminates when you delete your User Content or close your account, except where retention
            is required for legal compliance or where your content has been shared with other users.
          </p>
          <p className="mt-3">
            You may not upload, post, or transmit content that is unlawful, defamatory, obscene, harassing,
            fraudulent, or infringes on the intellectual property rights of any third party. OpenHire reserves
            the right to remove User Content that violates these Terms without prior notice.
          </p>
          <p className="mt-3">
            All Platform software, design, code, trademarks, logos, and content created by OpenHire are the
            exclusive property of OpenHire or its licensors and are protected by applicable intellectual property
            laws. Nothing in these Terms grants you any right to use OpenHire's trademarks, logos, or brand assets
            without express written permission.
          </p>
        </>
      ),
    },
    {
      id: 'ai-processing',
      title: '4. AI Processing Disclosure',
      content: (
        <>
          <p>
            OpenHire is an AI-powered recruitment platform. By using the Platform, you acknowledge and consent
            to the following:
          </p>
          <ul className="mt-3 space-y-2 list-disc list-inside text-gray-300">
            <li>
              <strong className="text-white">Resume and profile analysis:</strong> Your uploaded resume, profile data,
              work history, and skills may be processed by AI systems — including models provided by third parties
              such as OpenAI and Anthropic — for the purpose of matching you with relevant job opportunities,
              generating compatibility scores, and providing career recommendations.
            </li>
            <li>
              <strong className="text-white">Job posting optimization:</strong> For recruiter accounts, job postings
              and requirements may be analyzed by AI to improve candidate matching, suggest skill requirements,
              and generate outreach content.
            </li>
            <li>
              <strong className="text-white">No guaranteed accuracy:</strong> AI-generated match scores, career
              recommendations, and compatibility assessments are provided for informational purposes only and do
              not constitute professional career or hiring advice. OpenHire does not guarantee the accuracy,
              completeness, or fitness for a particular purpose of any AI-generated output.
            </li>
            <li>
              <strong className="text-white">Human oversight:</strong> Final hiring decisions are the sole
              responsibility of the employer. OpenHire's AI tools are intended to assist — not replace —
              human judgment in the recruitment process.
            </li>
            <li>
              <strong className="text-white">Data minimization:</strong> We transmit only the data necessary to
              generate AI outputs. Your data is not used to train third-party AI models without your explicit consent.
            </li>
          </ul>
          <p className="mt-3">
            For full details on how your data is processed by AI systems, please refer to our{' '}
            <a href="/privacy" className="text-[#00E5FF] hover:underline">Privacy Policy</a>.
          </p>
        </>
      ),
    },
    {
      id: 'subscriptions',
      title: '5. Subscription Billing and Payment Terms',
      content: (
        <>
          <p>
            OpenHire offers both free and paid subscription plans. Paid plans are available on monthly or annual
            billing cycles. All prices are displayed in U.S. Dollars (USD) unless otherwise specified.
          </p>
          <p className="mt-3">
            <strong className="text-white">Automatic Renewal:</strong> Paid subscriptions automatically renew at the
            end of each billing period (monthly or annual) unless you cancel before the renewal date. By providing
            your payment information, you authorize OpenHire to charge your payment method for all applicable
            fees on the renewal date.
          </p>
          <p className="mt-3">
            <strong className="text-white">Annual Plans:</strong> If you subscribe to an annual plan, you will be
            billed the full annual amount at the time of purchase and at each annual renewal. Annual plans are
            discounted compared to the equivalent monthly rate.
          </p>
          <p className="mt-3">
            <strong className="text-white">Plan Upgrades and Downgrades:</strong> You may upgrade your plan at any
            time; the new rate will be prorated for the remainder of your current billing period. Downgrades take
            effect at the start of the next billing period — you will retain access to your current plan's features
            through the end of the period already paid for. We do not offer prorated refunds for mid-cycle
            downgrades unless otherwise stated.
          </p>
          <p className="mt-3">
            <strong className="text-white">Failed Payments:</strong> If your payment fails, we will attempt to
            reprocess the charge. If payment is not collected within 7 days of the due date, your account may be
            downgraded to the free tier or suspended until payment is received.
          </p>
          <p className="mt-3">
            <strong className="text-white">Taxes:</strong> All fees are exclusive of applicable taxes. You are
            responsible for all taxes, levies, or duties imposed by taxing authorities in connection with your use
            of the Platform, excluding taxes on OpenHire's net income.
          </p>
          <p className="mt-3">
            Payment processing is handled by Stripe, Inc. Your payment information is transmitted directly to Stripe
            and is subject to Stripe's terms of service and privacy policy. OpenHire does not store your full
            credit card or banking information.
          </p>
        </>
      ),
    },
    {
      id: 'refunds',
      title: '6. Refund Policy',
      content: (
        <>
          <p>
            <strong className="text-white">14-Day Money-Back Guarantee:</strong> If you are not satisfied with a
            paid subscription, you may request a full refund within 14 days of your initial purchase or annual
            renewal date. To request a refund, contact us at{' '}
            <a href="mailto:support@example.com" className="text-[#00E5FF] hover:underline">
              support@example.com
            </a>{' '}
            with your account email and the reason for the request.
          </p>
          <p className="mt-3">
            The 14-day guarantee applies only to the first payment of each subscription term (initial purchase
            and each annual renewal). It does not apply to:
          </p>
          <ul className="mt-2 space-y-1 list-disc list-inside text-gray-300">
            <li>Monthly renewal payments after the initial 14-day window has passed</li>
            <li>Plan upgrades or add-on purchases</li>
            <li>Accounts suspended or terminated for violations of these Terms</li>
            <li>Requests submitted after the 14-day window has closed</li>
          </ul>
          <p className="mt-3">
            Approved refunds will be processed to your original payment method within 5–10 business days. Upon
            processing a refund, your subscription will be downgraded to the free tier immediately.
          </p>
          <p className="mt-3">
            Outside of the 14-day window, OpenHire does not offer partial or prorated refunds for unused
            subscription time. All subscription fees are non-refundable except as expressly stated in this section
            or as required by applicable law.
          </p>
        </>
      ),
    },
    {
      id: 'acceptable-use',
      title: '7. Acceptable Use Policy',
      content: (
        <>
          <p>You agree to use the Platform only for lawful purposes and in accordance with these Terms. You must not:</p>
          <ul className="mt-3 space-y-2 list-disc list-inside text-gray-300">
            <li>Use the Platform to post fraudulent, misleading, or discriminatory job listings</li>
            <li>
              Use the Platform to collect, scrape, or harvest personal information about other users without their
              consent
            </li>
            <li>
              Submit false or fabricated information about your identity, qualifications, or work history
            </li>
            <li>
              Use automated tools, bots, or scripts to interact with the Platform in a manner that places
              unreasonable load on our infrastructure
            </li>
            <li>Attempt to gain unauthorized access to any portion of the Platform or its underlying systems</li>
            <li>
              Transmit viruses, malware, or other harmful code through the Platform
            </li>
            <li>
              Use the Platform to send unsolicited commercial communications (spam) to other users
            </li>
            <li>
              Impersonate any person or entity, or misrepresent your affiliation with any person or entity
            </li>
            <li>
              Violate any applicable laws, including employment discrimination laws, privacy laws, and export
              control regulations
            </li>
          </ul>
          <p className="mt-3">
            OpenHire reserves the right to investigate and take appropriate action against any User who, in
            our sole discretion, violates this policy, including removing User Content, suspending or terminating
            accounts, and reporting violations to law enforcement.
          </p>
        </>
      ),
    },
    {
      id: 'termination',
      title: '8. Account Suspension and Termination',
      content: (
        <>
          <p>
            <strong className="text-white">Your right to cancel:</strong> You may close your account at any time
            through your account settings or by contacting{' '}
            <a href="mailto:support@example.com" className="text-[#00E5FF] hover:underline">
              support@example.com
            </a>. Upon cancellation, your account will be downgraded to the free tier at the end of your current
            billing period (if applicable), and your data will be handled in accordance with our{' '}
            <a href="/privacy" className="text-[#00E5FF] hover:underline">Privacy Policy</a>.
          </p>
          <p className="mt-3">
            <strong className="text-white">Our right to suspend or terminate:</strong> OpenHire reserves the
            right, in its sole discretion, to suspend or permanently terminate your account and access to the
            Platform at any time, with or without notice, for any of the following reasons:
          </p>
          <ul className="mt-2 space-y-1 list-disc list-inside text-gray-300">
            <li>Violation of these Terms of Service or our Acceptable Use Policy</li>
            <li>Providing false or misleading information at registration or in User Content</li>
            <li>Engaging in fraudulent, abusive, or harmful conduct on the Platform</li>
            <li>Non-payment of fees due</li>
            <li>Any conduct that OpenHire determines, in its reasonable discretion, is harmful to other users,
              third parties, or the Platform</li>
          </ul>
          <p className="mt-3">
            Upon termination for cause, you will not be entitled to a refund of any prepaid fees. If we terminate
            your account without cause, we will refund any prepaid fees on a prorated basis for the unused portion
            of your subscription.
          </p>
          <p className="mt-3">
            All provisions of these Terms that by their nature should survive termination will survive, including
            ownership provisions, warranty disclaimers, indemnification, and limitations of liability.
          </p>
        </>
      ),
    },
    {
      id: 'disclaimers',
      title: '9. Disclaimers and Limitation of Liability',
      content: (
        <>
          <p>
            <strong className="text-white">AS IS:</strong> THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE"
            WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED
            WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR AVAILABILITY.
            WE DO NOT WARRANT THAT THE PLATFORM WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES OR OTHER
            HARMFUL COMPONENTS.
          </p>
          <p className="mt-3">
            <strong className="text-white">NO EMPLOYMENT GUARANTEE:</strong> OpenHire makes no representation
            or guarantee that use of the Platform will result in employment, the hiring of qualified candidates,
            or any particular business outcome. Job matching, AI-generated scores, and career recommendations are
            provided for informational purposes only.
          </p>
          <p className="mt-3">
            <strong className="text-white">LIMITATION OF LIABILITY:</strong> TO THE MAXIMUM EXTENT PERMITTED BY
            APPLICABLE LAW, OPENHIRE AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, AND LICENSORS SHALL NOT
            BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES — INCLUDING LOSS
            OF PROFITS, DATA, GOODWILL, OR BUSINESS INTERRUPTION — ARISING FROM YOUR USE OF OR INABILITY TO USE
            THE PLATFORM, EVEN IF OPENHIRE HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
          </p>
          <p className="mt-3">
            IN NO EVENT SHALL OPENHIRE'S TOTAL AGGREGATE LIABILITY TO YOU EXCEED THE GREATER OF (A) THE AMOUNT
            YOU PAID TO OPENHIRE IN THE 12 MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED U.S. DOLLARS ($100).
          </p>
          <p className="mt-3">
            Some jurisdictions do not allow the exclusion of certain warranties or limitation of liability. In such
            jurisdictions, our liability is limited to the greatest extent permitted by law.
          </p>
        </>
      ),
    },
    {
      id: 'indemnification',
      title: '10. Indemnification',
      content: (
        <>
          <p>
            You agree to indemnify, defend, and hold harmless OpenHire, its affiliates, officers, directors,
            employees, agents, licensors, and service providers from and against any claims, liabilities, damages,
            judgments, awards, losses, costs, expenses, or fees (including reasonable attorneys' fees) arising
            out of or relating to:
          </p>
          <ul className="mt-3 space-y-1 list-disc list-inside text-gray-300">
            <li>Your violation of these Terms</li>
            <li>Your User Content, including any claim that your User Content infringes the rights of any third party</li>
            <li>Your use of the Platform in violation of applicable law</li>
            <li>Your misrepresentation of your identity, qualifications, or authority to act on behalf of an organization</li>
          </ul>
          <p className="mt-3">
            OpenHire reserves the right to assume the exclusive defense and control of any matter subject to
            indemnification by you, in which case you agree to cooperate with our defense of such claim.
          </p>
        </>
      ),
    },
    {
      id: 'privacy',
      title: '11. Privacy',
      content: (
        <>
          <p>
            Your privacy is important to us. Our collection, use, and protection of your personal information is
            governed by our{' '}
            <a href="/privacy" className="text-[#00E5FF] hover:underline">Privacy Policy</a>, which is incorporated
            into these Terms by reference. By using the Platform, you consent to the data practices described in
            our Privacy Policy.
          </p>
          <p className="mt-3">
            The Platform is not directed to children under the age of 18. If we become aware that a child under 18
            has provided us with personal information, we will take steps to delete that information promptly.
          </p>
        </>
      ),
    },
    {
      id: 'dispute',
      title: '12. Dispute Resolution and Governing Law',
      content: (
        <>
          <p>
            <strong className="text-white">Governing Law:</strong> These Terms and any dispute arising from your
            use of the Platform shall be governed by and construed in accordance with the laws of the State of
            Delaware, United States, without regard to its conflict of law provisions.
          </p>
          <p className="mt-3">
            <strong className="text-white">Informal Resolution:</strong> Before initiating any formal proceeding,
            you agree to first attempt to resolve any dispute informally by contacting us at{' '}
            <a href="mailto:legal@example.com" className="text-[#00E5FF] hover:underline">
              legal@example.com
            </a>{' '}
            with a written description of the dispute. We will attempt to resolve the dispute informally within
            30 days of receiving your notice.
          </p>
          <p className="mt-3">
            <strong className="text-white">Binding Arbitration:</strong> If informal resolution is unsuccessful,
            any dispute, claim, or controversy arising out of or relating to these Terms or the Platform shall be
            resolved by binding individual arbitration administered by the American Arbitration Association (AAA)
            under its Commercial Arbitration Rules. The arbitration shall be conducted in English and the
            arbitrator's decision shall be final and binding.
          </p>
          <p className="mt-3">
            <strong className="text-white">Class Action Waiver:</strong> You agree that any arbitration or
            proceeding shall be conducted solely on an individual basis. You waive any right to bring or participate
            in a class action, collective action, or representative proceeding. You also waive any right to a jury
            trial.
          </p>
          <p className="mt-3">
            <strong className="text-white">Exceptions:</strong> Either party may seek injunctive or other
            equitable relief in a court of competent jurisdiction to prevent irreparable harm pending arbitration.
            Claims related to intellectual property infringement may be brought directly in court.
          </p>
          <p className="mt-3">
            <strong className="text-white">Jurisdiction:</strong> For matters not subject to arbitration, you
            consent to the exclusive jurisdiction of the state and federal courts located in the State of Delaware.
          </p>
        </>
      ),
    },
    {
      id: 'third-party',
      title: '13. Third-Party Services and Links',
      content: (
        <>
          <p>
            The Platform may contain links to third-party websites, services, or resources. These links are provided
            for your convenience only. OpenHire has no control over the content, privacy practices, or terms of
            such third-party services and is not responsible for any loss or damage that may arise from your use of them.
          </p>
          <p className="mt-3">
            The Platform integrates with third-party services including Stripe (payment processing), Google
            (authentication and analytics), Resend (email delivery), and AI model providers. Your use of these
            integrations is subject to the respective third-party terms of service and privacy policies.
          </p>
        </>
      ),
    },
    {
      id: 'general',
      title: '14. General Provisions',
      content: (
        <>
          <p>
            <strong className="text-white">Entire Agreement:</strong> These Terms, together with our Privacy
            Policy and any other policies or agreements incorporated herein, constitute the entire agreement
            between you and OpenHire with respect to your use of the Platform and supersede all prior agreements.
          </p>
          <p className="mt-3">
            <strong className="text-white">Severability:</strong> If any provision of these Terms is found to be
            invalid or unenforceable, that provision will be modified to the minimum extent necessary to make it
            enforceable. The remaining provisions will continue in full force and effect.
          </p>
          <p className="mt-3">
            <strong className="text-white">Waiver:</strong> Our failure to enforce any provision of these Terms
            shall not constitute a waiver of our right to enforce that provision in the future.
          </p>
          <p className="mt-3">
            <strong className="text-white">Assignment:</strong> You may not assign or transfer these Terms or any
            rights hereunder without our prior written consent. OpenHire may assign these Terms, including in
            connection with a merger, acquisition, or sale of assets, without restriction.
          </p>
          <p className="mt-3">
            <strong className="text-white">Force Majeure:</strong> OpenHire shall not be liable for any delay
            or failure to perform resulting from causes outside our reasonable control, including but not limited
            to acts of God, natural disasters, pandemic, war, terrorism, strikes, or internet or infrastructure
            outages.
          </p>
        </>
      ),
    },
    {
      id: 'contact',
      title: '15. Contact Information',
      content: (
        <>
          <p>If you have questions, concerns, or requests related to these Terms of Service, please contact us:</p>
          <div className="mt-4 space-y-2 text-gray-300">
            <p>
              <strong className="text-white">General inquiries:</strong>{' '}
              <a href="mailto:support@example.com" className="text-[#00E5FF] hover:underline">
                support@example.com
              </a>
            </p>
            <p>
              <strong className="text-white">Legal matters:</strong>{' '}
              <a href="mailto:legal@example.com" className="text-[#00E5FF] hover:underline">
                legal@example.com
              </a>
            </p>
            <p>
              <strong className="text-white">Billing and subscriptions:</strong>{' '}
              <a href="mailto:billing@example.com" className="text-[#00E5FF] hover:underline">
                billing@example.com
              </a>
            </p>
            <p className="mt-3">
              <strong className="text-white">Mailing address:</strong>
              <br />
              OpenHire, Inc.
              <br />
              Legal Department
              <br />
              United States
            </p>
          </div>
        </>
      ),
    },
  ];

  return (
    <div style={{ backgroundColor: '#0a0e14', minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-3">Terms of Service</h1>
          <p className="text-gray-400 text-sm">Last updated: March 2026</p>
          <p className="mt-4 text-gray-300 leading-relaxed">
            These Terms of Service govern your access to and use of OpenHire's AI-powered recruitment platform.
            Please read them carefully before using our services. By creating an account or using the Platform,
            you agree to be bound by these Terms.
          </p>
          {/* Quick nav */}
          <div
            className="mt-6 p-5 rounded-2xl border border-white/5"
            style={{ backgroundColor: '#1c2026' }}
          >
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Navigation</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="text-sm text-[#00E5FF] hover:underline py-0.5"
                >
                  {s.title}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="rounded-2xl p-6 border border-white/5 scroll-mt-8"
              style={{ backgroundColor: '#1c2026' }}
            >
              <h2 className="text-xl font-bold text-white mb-4">{section.title}</h2>
              <div className="text-gray-300 leading-relaxed text-sm">{section.content}</div>
            </section>
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-10 text-center">
          <p className="text-gray-500 text-xs">
            © {new Date().getFullYear()} OpenHire, Inc. All rights reserved.{' '}
            <a href="/privacy" className="text-[#00E5FF] hover:underline">Privacy Policy</a>
            {' · '}
            <a href="/contact" className="text-[#00E5FF] hover:underline">Contact Us</a>
          </p>
        </div>
      </div>
    </div>
  );
}
