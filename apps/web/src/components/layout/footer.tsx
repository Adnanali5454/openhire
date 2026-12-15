import React from 'react';
import Link from 'next/link';
import { Mail, Linkedin, Twitter } from 'lucide-react';
import { OpenHireLogo } from '@/components/ui/logo';

const SOCIAL_LINKS = [
  { icon: Linkedin, href: 'https://linkedin.com/company/openhire', label: 'LinkedIn' },
  { icon: Twitter, href: 'https://twitter.com/openhire', label: 'Twitter' },
  { icon: Mail, href: 'mailto:hello@example.com', label: 'Email' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t" style={{ backgroundColor: '#10141a', borderColor: 'rgba(255,255,255,0.06)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="mb-4">
              <OpenHireLogo height={28} />
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              Your gateway to career opportunities. Recruitment redefined.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm font-headline">For Job Seekers</h4>
            <ul className="space-y-2.5">
              {[['Find Jobs', '/jobs'], ['Browse Companies', '/companies'], ['Pricing', '/pricing'], ['Blog', '/blog']].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-slate-500 hover:text-slate-300 transition text-sm">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm font-headline">For Recruiters</h4>
            <ul className="space-y-2.5">
              {[['Post a Job', '/sign-up?role=recruiter'], ['Recruiting Guide', '/features'], ['Pricing', '/pricing']].map(([label, href]) => (
                <li key={label}><Link href={href} className="text-slate-500 hover:text-slate-300 transition text-sm">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm font-headline">Company</h4>
            <ul className="space-y-2.5">
              {[['About', '/about'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Contact', '/contact']].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-slate-500 hover:text-slate-300 transition text-sm">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          <p className="text-slate-600 text-sm">&copy; {currentYear} OpenHire. All rights reserved.</p>
          <div className="flex gap-4">
            {SOCIAL_LINKS.map(({ icon: Icon, href, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-slate-300 transition" aria-label={label}>
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
