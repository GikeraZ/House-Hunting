import { Link } from 'react-router-dom';
import { Building2, Users, Shield, Zap, Heart, Target, CheckCircle } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

const About = () => {
  const values = [
    { icon: Heart, title: 'Customer First', description: 'Every decision we make starts with the needs of house seekers and property owners in mind.' },
    { icon: Shield, title: 'Trust & Transparency', description: 'Verified listings, accurate information, and honest communication build lasting relationships.' },
    { icon: Target, title: 'Quality Over Quantity', description: 'We prioritize well-maintained, fairly priced properties over volume of listings.' },
    { icon: Zap, title: 'Speed & Efficiency', description: 'Modern technology makes finding and listing properties faster than ever before.' },
    { icon: Users, title: 'Community Focused', description: 'Built for the Kenyan rental market with local needs and preferences at heart.' },
    { icon: Building2, title: 'Continuous Innovation', description: 'Always improving our platform based on user feedback and market trends.' },
  ];

  const team = [
    { name: 'James Mwangi', role: 'Founder & CEO', bio: 'Real estate expert with 15+ years in Kenyan property market.' },
    { name: 'Sarah Ochieng', role: 'Operations Director', bio: 'Ensures smooth property verification and customer support.' },
    { name: 'David Kimani', role: 'Technology Lead', bio: 'Builds scalable solutions for modern property search.' },
    { name: 'Grace Wanjiku', role: 'Customer Success', bio: 'Helps tenants find their perfect home with personalized guidance.' },
  ];

  const stats = [
    { value: '2,500+', label: 'Properties Listed' },
    { value: '15,000+', label: 'Happy Tenants' },
    { value: '500+', label: 'Property Owners' },
    { value: '98%', label: 'Satisfaction Rate' },
  ];

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <section className="mb-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">About HouseHunting Kenya</h1>
            <div className="prose prose-gray max-w-none text-lg">
              <p className="mb-4">
                Founded in 2024, HouseHunting Kenya was born from a simple frustration: 
                finding a rental home in Kenya was unnecessarily difficult, time-consuming, and often unreliable.
              </p>
              <p className="mb-4">
                We set out to build a platform that connects genuine property owners with serious house seekers, 
                eliminating the noise, scams, and inefficiencies that plague traditional house hunting.
              </p>
              <p className="mb-4">
                Today, we're Kenya's fastest-growing property marketplace, helping thousands of people 
                find their perfect rental home every month.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-20" aria-labelledby="mission-heading">
          <h2 id="mission-heading" className="text-3xl font-bold text-gray-900 text-center mb-12">Our Mission & Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="p-6 h-full">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600 mb-4">
                  <value.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-20 bg-gray-50 rounded-2xl p-8 md:p-16" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="text-3xl font-bold text-gray-900 text-center mb-12">Our Impact in Numbers</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl sm:text-5xl font-bold text-primary-900">{stat.value}</p>
                <p className="text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20" aria-labelledby="team-heading">
          <h2 id="team-heading" className="text-3xl font-bold text-gray-900 text-center mb-12">Meet Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <Card key={index} className="p-6 text-center">
                <div className="w-24 h-24 bg-primary-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Users className="w-12 h-12 text-primary-600" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                <p className="text-primary-600 text-sm font-medium mb-2">{member.role}</p>
                <p className="text-gray-600 text-sm">{member.bio}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="text-center" aria-labelledby="cta-heading">
          <h2 id="cta-heading" className="text-3xl font-bold text-gray-900 mb-4">Ready to Find Your Home?</h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Join thousands of Kenyans who have found their perfect rental property through HouseHunting.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/properties" className="btn-primary text-lg px-8 py-4">Start Searching</Link>
            <Link to="/contact" className="btn-secondary text-lg px-8 py-4">Contact Us</Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;