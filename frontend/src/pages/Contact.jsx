import { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Clock, CheckCircle, Send } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { inquiryAPI, settingsAPI } from '../services/api';

const Contact = () => {
  const [settings, setSettings] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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

  const phone = settings.contact_phone || '0717063522';
  const whatsapp = settings.contact_whatsapp || '254717063522';
  const email = settings.contact_email || 'mosesgikera2202@gmail.com';

  const contactInfo = [
    { icon: Phone, label: 'Phone', value: phone, href: `tel:${phone.replace(/\s/g, '')}`, description: 'Mon-Sat 8am-6pm' },
    { icon: Mail, label: 'Email', value: email, href: `mailto:${email}`, description: '24/7 email support' },
    { icon: MapPin, label: 'Office', value: settings.address || 'Chuka Ndagani', href: '#', description: 'By appointment only' },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: `https://wa.me/${whatsapp}`, description: 'Instant response' },
  ];

  const faqs = [
    {
      question: 'How do I list my property on HomeHunt?',
      answer: 'Create an admin account, log in to the dashboard, and use the "Add New House" feature to submit your property details and photos. Our team will review and publish it within 24 hours.'
    },
    {
      question: 'Is it free to browse properties?',
      answer: 'Yes, browsing and searching for properties is completely free. You only need to contact the property owner/agent directly via WhatsApp or phone to inquire or schedule a viewing.'
    },
    {
      question: 'How do I schedule a property viewing?',
      answer: 'On any property details page, fill out the "Request House Viewing" form with your details and preferred date/time. The property owner will contact you to confirm the appointment.'
    },
    {
      question: 'Are all properties verified?',
      answer: 'We verify all property listings before publishing. However, we recommend conducting your own due diligence, including physical viewings, before making any commitments.'
    },
    {
      question: 'Can I save properties to view later?',
      answer: 'Yes. Tap the heart icon on any property card to save it. Your saved properties are stored on your device and are available any time from the Saved tab.'
    },
    {
      question: 'What if I have a complaint about a listing?',
      answer: 'Please contact us immediately via email or WhatsApp with the property reference number and details of your concern. We take all complaints seriously and investigate promptly.'
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.message.trim()) newErrors.message = 'Message is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSubmitting(false);
      return;
    }

    try {
      await inquiryAPI.createContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      setErrors({ form: 'Failed to send message. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
          <p className="text-gray-600 text-lg">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-1">
            <Card className="p-6 h-full">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Get in Touch</h3>
              <div className="space-y-6">
                {contactInfo.map((item, index) => (
                  <a key={index} href={item.href} className="flex items-start gap-4 group" target="_blank" rel="noopener noreferrer">
                    <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-primary-200 transition-colors">
                      <item.icon className="w-6 h-6 text-primary-600" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.label}</p>
                      <p className="text-gray-600">{item.value}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.description}</p>
                    </div>
                  </a>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {submitted ? (
              <Card className="p-8 text-center">
                <CheckCircle className="w-16 h-16 text-accent-600 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                <p className="text-gray-600 mb-6">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                <Button variant="primary" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </Button>
              </Card>
            ) : (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Send Us a Message</h3>
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      name="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      error={errors.name}
                      required
                      placeholder="Name"
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      error={errors.email}
                      required
                      placeholder="Email"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Input
                      label="Phone Number"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      error={errors.phone}
                      required
                      placeholder="+254 7XX XXX XXX"
                    />
                    <Input
                      label="Subject"
                      name="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                      error={errors.subject}
                      required
                      placeholder="Property inquiry / General question / Complaint"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="label">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      rows={5}
                      className={`input resize-none ${errors.message ? 'border-red-500' : ''}`}
                      required
                      placeholder="Tell us how we can help you..."
                    />
                    {errors.message && <p className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
                  </div>
                  {errors.form && <p className="text-sm text-red-600" role="alert">{errors.form}</p>}
                  <Button type="submit" variant="primary" fullWidth loading={submitting}>
                    <Send className="w-5 h-5" aria-hidden="true" />
                    Send Message
                  </Button>
                </form>
              </Card>
            )}
          </div>
        </div>

        <section aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="text-3xl font-bold text-gray-900 text-center mb-12">Frequently Asked Questions</h2>
          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="group card p-6">
                <summary className="flex items-center justify-between cursor-pointer list-none">
                  <span className="font-medium text-gray-900 pr-8">{faq.question}</span>
                  <Clock className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" aria-hidden="true" />
                </summary>
                <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in">
                  <p className="text-gray-600">{faq.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Contact;