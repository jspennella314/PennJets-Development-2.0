import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaInstagram, FaFacebookF, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import usePrerenderedState from '../../../hooks/usePrerenderedState';

const Footer = () => {
  // The year the prerender wrote, then the clock's after mount, so a page
  // built on 31 December still hydrates on 1 January. WO-4.60.
  const [currentYear, setCurrentYear] = usePrerenderedState('year', () => new Date().getFullYear());
  useEffect(() => { setCurrentYear(new Date().getFullYear()); }, [setCurrentYear]);

  // Map icon components
  const iconMap = {
    instagram: <FaInstagram className="w-4 h-4" />,
    facebook: <FaFacebookF className="w-4 h-4" />,
    linkedin: <FaLinkedinIn className="w-4 h-4" />,
    twitter: <FaXTwitter className="w-4 h-4" />,
  };

  const footerSections = [
    {
      // "Services" until the page went (WO-4.53); Joseph's heading, 2026-10-28.
      title: 'What We Do',
      links: [
        // Aircraft Sales and Aircraft Acquisition went with the Services page;
        // the Aircraft column's Sell and Buy rows already point there. WO-4.53.
        { name: 'Charter Services', href: '/charter' },
        { name: 'Consulting', href: '/consulting' },
      ]
    },
    {
      title: 'Aircraft',
      links: [
        { name: 'Buy an Aircraft', href: '/buy' },
        // Recent Inquiries, WO-4.52.
        { name: 'See recent inquiries', href: '/aircraft' },
        { name: 'Sell Your Aircraft', href: '/sell' },
        // Joseph, 2026-10-28: market commentary is the Market Notes; valuation
        // is part of Consulting's ownership analysis. WO-4.53.
        { name: 'Market Analysis', href: '/blog' },
        { name: 'Valuation Services', href: '/consulting' },
      ]
    },
    {
      title: 'Company',
      links: [
        { name: 'About Us', href: '/about' },
        { name: 'Who You\'ll Work With', href: '/about#team' },
        { name: 'Market Notes', href: '/blog' },
        { name: 'Contact', href: '/contact' },
      ]
    },
    {
      title: 'Social',
      links: [
        { name: 'Instagram', href: 'https://www.instagram.com/pennjets/', external: true, iconKey: 'instagram' },
        { name: 'Facebook', href: 'https://www.facebook.com/pennjets', external: true, iconKey: 'facebook' },
        { name: 'LinkedIn', href: 'https://www.linkedin.com/company/penn-jets-llc/', external: true, iconKey: 'linkedin' },
        { name: 'X', href: 'https://x.com/pennjets', external: true, iconKey: 'twitter' },
      ]
    },
    {
      title: 'Legal',
      links: [
        { name: 'Privacy Policy', href: '/privacy-policy' },
        { name: 'Terms of Service', href: '/terms-of-service' },
        { name: 'Cookie Policy', href: '/cookie-policy' },
        { name: 'Compliance', href: '/compliance' },
      ]
    }
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto container-padding">
        <div className="py-12 lg:py-16">
          {/* Two columns of links on a phone, the company block across both
              (WO-4.63, S7). */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-x-6 gap-y-8 lg:gap-8">
            {/* Company Info */}
            <div className="col-span-2">
              <Link to="/" className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">P</span>
                </div>
                <span className="text-xl font-bold">Penn Jets</span>
              </Link>
              {/* The slogan as the footer's tagline, with the comma (Joseph,
                  2026-10-21). WO-4.52. */}
              <p className="mb-2 font-semibold text-white" data-footer-tagline>The Access, You Deserve</p>
              <p className="text-gray-400 mb-6 max-w-md">
                Private aviation sales and consulting. We help clients buy, sell, and charter
                aircraft with straightforward advice and personal service.
              </p>
            </div>

            {/* Footer Links */}
            {footerSections.map((section) => (
              <div key={section.title}>
                <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
                {/* Each link is a row at least 44 px high (WO-4.63, S7); the rows
                    replace the 12 px gaps that spaced them before. */}
                <ul>
                  {section.links.map((link) => (
                    <li key={link.name}>
                      {link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-white transition-colors flex min-h-[44px] items-center gap-2"
                        >
                          {link.iconKey && iconMap[link.iconKey]}
                          {link.name}
                        </a>
                      ) : (
                        <Link
                          to={link.href}
                          className="text-gray-400 hover:text-white transition-colors flex min-h-[44px] items-center gap-2"
                        >
                          {link.iconKey && iconMap[link.iconKey]}
                          {link.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Air charter broker disclosure (14 CFR 295.23). Wording approved by Joseph 2026-09-20. */}
        <div className="py-5 border-t border-gray-800">
          <p className="text-xs leading-relaxed text-gray-400 max-w-4xl">
            Penn Jets LLC is an air charter broker, not a direct air carrier or direct foreign air carrier, and does not own, operate, or have operational control of any aircraft. All charter flights arranged by Penn Jets are operated by properly licensed direct air carriers or direct foreign air carriers, which have exclusive operational control of each flight.
          </p>
        </div>

        {/* Bottom Section */}
        <div className="py-6 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-gray-400 text-sm mb-4 md:mb-0">
              © {currentYear} Penn Jets. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <span>Call: (201) 241-2749</span>
              {/* was info@pennjets.com, a dead mailbox. See WO-4.20: all four
                  published addresses collapse to joe@ until real aliases exist. */}
              <span>Email: joe@pennjets.com</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;