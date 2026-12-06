import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { settingsAPI } from '../services/api';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [settings, setSettings] = useState({});

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await settingsAPI.getPublic();
        setSettings(response.data.data.settings);
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };
    fetchSettings();
  }, []);
  
  const footerLinks = {
    company: [
      { label: 'About Us', to: '/about' },
      { label: 'Properties', to: '/properties' },
      { label: 'Locations', to: '/locations' },
      { label: 'Saved Properties', to: '/saved' },
      { label: 'Categories', to: '/categories' },
    ],
    support: [
      { label: 'Contact Us', to: '/contact' },
      { label: 'FAQs', to: '/contact#faq-heading' },
      { label: 'Request a Viewing', to: '/properties' },
    ],
    categories: [
      { label: 'Bedsitters', to: '/properties?category=bedsitters' },
      { label: 'Single Rooms', to: '/properties?category=single-rooms' },
      { label: '1 Bedroom', to: '/properties?category=one-bedroom' },
      { label: '2 Bedroom', to: '/properties?category=two-bedroom' },
      { label: '3 Bedroom', to: '/properties?category=three-bedroom' },
    ],
  };

  const phone = settings.contact_phone || '0717063522';
  const whatsapp = settings.contact_whatsapp || '254717063522';
  const email = settings.contact_email || 'mosesgikera2202@gmail.com';

  const socialLinks = [
    { icon: Facebook, href: settings.facebook_url || 'https://facebook.com/househuntingkenya', label: 'Facebook' },
    { icon: Twitter, href: settings.twitter_url || 'https://twitter.com/househuntingke', label: 'Twitter' },
    { icon: Instagram, href: settings.instagram_url || 'https://instagram.com/househuntingkenya', label: 'Instagram' },
    { icon: Linkedin, href: settings.linkedin_url || 'https://linkedin.com/company/househuntingkenya', label: 'LinkedIn' },
  ];

  const contactInfo = [
    { icon: Phone, label: 'Call Us', value: phone, href: `tel:${phone.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email Us', value: email, href: `mailto:${email}` },
    { icon: MapPin, label: 'Visit Us', value: settings.address || 'Chuka Ndagani', href: '#' },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: `https://wa.me/${whatsapp}` },
  ];

  return (
    <footer className="bg-primary-900 text-white" role="contentinfo">
      <div className="container mx-auto px-4 pt-16 pb-24 lg:pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl mb-6" aria-label="HomeHunt Kenya Home">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-800">
                <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
                </svg>
              </span>
              <span>HomeHunt<span className="text-accent-400"> Kenya</span></span>
            </Link>
            <p className="text-primary-300 text-base leading-relaxed mb-6 max-w-xs">
              Kenya's leading property marketplace connecting tenants with verified rental homes. 
              Find your perfect home today with ease and confidence.
            </p>
            <div className="flex gap-4">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-primary-800 flex items-center justify-center text-primary-200 hover:bg-primary-700 hover:text-white transition-all duration-200"
                  aria-label={`Follow us on ${label}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.company.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-primary-300 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.support.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-primary-300 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Popular Categories</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.categories.map(({ label, to }) => (
                <li key={label}>
                  <Link to={to} className="text-primary-300 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3" role="list">
              {contactInfo.map(({ icon: Icon, label, value, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="flex items-center gap-3 text-primary-300 hover:text-white transition-colors"
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-primary-400">{label}</p>
                      <p className="text-sm">{value}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-primary-400 text-sm">
              © {currentYear} HomeHunt Kenya. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-primary-400">
              <Link to="/about" className="hover:text-white transition-colors">About</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;