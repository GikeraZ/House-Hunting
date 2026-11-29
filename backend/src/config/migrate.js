import sequelize from './database.js';
import {
  Admin,
  Category,
  Property,
  PropertyImage,
  Inquiry,
  ViewingRequest,
  WebsiteSettings
} from '../models/index.js';
import bcrypt from 'bcryptjs';

const migrate = async () => {
  try {
    console.log('Starting database migration...');
    
    // Sync all models
    const isSQLite = sequelize.getDialect() === 'sqlite';
    if (isSQLite) await sequelize.query('PRAGMA foreign_keys = OFF');
    try {
      await sequelize.sync(isSQLite ? { alter: true } : {});
    } finally {
      if (isSQLite) await sequelize.query('PRAGMA foreign_keys = ON');
    }
    console.log('Database tables synchronized successfully.');
    
    // Create default admin if not exists
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      await Admin.create({
        username: 'admin',
        email: 'admin@househunting.co.ke',
        password: hashedPassword,
        fullName: 'System Administrator',
        phone: '+254700000000',
        role: 'super_admin',
        isActive: true
      });
      console.log('Default admin created: admin / admin123');
    }
    
    // Create default categories if not exist
    const categoryCount = await Category.count();
    if (categoryCount === 0) {
      const categories = [
        { name: 'Single Rooms', description: 'Single room accommodations', icon: 'home', displayOrder: 1 },
        { name: 'Bedsitters', description: 'Bedsitter apartments', icon: 'bed', displayOrder: 2 },
        { name: 'Studio Apartments', description: 'Self-contained studio units', icon: 'building-2', displayOrder: 3 },
        { name: 'One Bedroom', description: 'One bedroom apartments', icon: 'home', displayOrder: 4 },
        { name: 'Two Bedroom', description: 'Two bedroom apartments', icon: 'home', displayOrder: 5 },
        { name: 'Three Bedroom', description: 'Three bedroom apartments', icon: 'building-2', displayOrder: 6 },
        { name: 'Self-Contained Rooms', description: 'Self-contained single rooms', icon: 'shield-check', displayOrder: 7 },
        { name: 'Shared Accommodation', description: 'Shared housing options', icon: 'users', displayOrder: 8 },
        { name: 'Commercial Rental Spaces', description: 'Commercial properties for rent', icon: 'store', displayOrder: 9 }
      ];
      
      for (const cat of categories) {
        await Category.create(cat);
      }
      console.log('Default categories created.');
    }
    
    // Create default website settings if not exist
    const settingsCount = await WebsiteSettings.count();
    if (settingsCount === 0) {
      const settings = [
        { key: 'site_name', value: 'HouseHunting Kenya', type: 'string', description: 'Website name', isPublic: true },
        { key: 'site_tagline', value: 'Find Your Perfect Home Today', type: 'string', description: 'Website tagline', isPublic: true },
        { key: 'contact_phone', value: '0717063522', type: 'string', description: 'Main contact phone', isPublic: true },
        { key: 'contact_whatsapp', value: '254717063522', type: 'string', description: 'WhatsApp business number', isPublic: true },
        { key: 'contact_email', value: 'mosesgikera2202@gmail.com', type: 'string', description: 'Contact email', isPublic: true },
        { key: 'address', value: 'Chuka Ndagani', type: 'string', description: 'Business address', isPublic: true },
        { key: 'facebook_url', value: 'https://facebook.com/househuntingkenya', type: 'string', description: 'Facebook page URL', isPublic: true },
        { key: 'twitter_url', value: 'https://twitter.com/househuntingke', type: 'string', description: 'Twitter/X profile URL', isPublic: true },
        { key: 'instagram_url', value: 'https://instagram.com/househuntingkenya', type: 'string', description: 'Instagram profile URL', isPublic: true },
        { key: 'linkedin_url', value: 'https://linkedin.com/company/househuntingkenya', type: 'string', description: 'LinkedIn company URL', isPublic: true },
        { key: 'hero_background_image', value: '', type: 'string', description: 'Hero section background image URL', isPublic: true },
        { key: 'properties_per_page', value: '12', type: 'number', description: 'Number of properties per page', isPublic: true },
        { key: 'currency', value: 'KSh', type: 'string', description: 'Currency symbol', isPublic: true },
        { key: 'currency_code', value: 'KES', type: 'string', description: 'Currency code', isPublic: true }
      ];
      
      for (const setting of settings) {
        await WebsiteSettings.create(setting);
      }
      console.log('Default website settings created.');
    }
    
    const contactSettings = {
      contact_phone: '0717063522',
      contact_whatsapp: '254717063522',
      contact_email: 'mosesgikera2202@gmail.com',
      address: 'Chuka Ndagani'
    };
    for (const [key, value] of Object.entries(contactSettings)) {
      const [setting, created] = await WebsiteSettings.findOrCreate({
        where: { key },
        defaults: { value, type: 'string', isPublic: true }
      });
      if (created) {
        setting.value = value;
        await setting.save();
      }
    }
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrate();