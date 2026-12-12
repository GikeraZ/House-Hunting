import sequelize from './database.js';
import {
  Admin,
  Category,
  Property,
  PropertyImage,
  Inquiry,
  ViewingRequest
} from '../models/index.js';

const seed = async () => {
  try {
    console.log('Starting database seeding...');

    const admin = await Admin.findOne({ where: { username: 'admin' } });
    const categories = await Category.findAll();

    if (!admin) {
      console.error('Admin not found. Run migration first.');
      process.exit(1);
    }

    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.name] = cat.id;
    });

    const properties = [
      {
        title: 'Modern 2 Bedroom Apartment in Kilimani',
        description: 'Beautiful modern 2-bedroom apartment in a secure gated community in Kilimani. Features include spacious living area, modern kitchen with built-in cabinets, en-suite master bedroom, balcony with city views, ample parking, backup generator, and 24/7 security. Walking distance to Yaya Centre, Prestige Plaza, and major restaurants.',
        categoryId: categoryMap['Two Bedroom'],
        monthlyRent: 85000,
        location: 'Kilimani',
        town: 'Nairobi',
        estate: 'Kilimani',
        landmark: 'Near Yaya Centre',
        bedrooms: 2,
        bathrooms: 2,
        amenities: JSON.stringify(['Parking', 'Backup Generator', '24/7 Security', 'Balcony', 'Built-in Wardrobes', 'Modern Kitchen', 'En-suite Master', 'Lift Access', 'Borehole Water', 'Solar Water Heating']),
        waterAvailability: 'constant',
        electricityAvailability: 'backup_generator',
        securityInfo: 'Gated community with 24/7 security guards, CCTV surveillance, electric fence, and biometric access control.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2896,
        longitude: 36.7873,
        isFeatured: true,
        postedBy: admin.id
      },
      {
        title: 'Spacious 3 Bedroom House in Kileleshwa',
        description: 'Elegant 3-bedroom house in a quiet leafy suburb of Kileleshwa. All bedrooms are en-suite with walk-in closets. Large living and dining area, modern kitchen with appliances, servant quarters, beautiful garden, 2 parking spaces, borehole water, and backup generator. Close to Lavington Mall and Valley Road.',
        categoryId: categoryMap['Three Bedroom'],
        monthlyRent: 180000,
        location: 'Kileleshwa',
        town: 'Nairobi',
        estate: 'Kileleshwa',
        landmark: 'Near Lavington Mall',
        bedrooms: 3,
        bathrooms: 3,
        amenities: JSON.stringify(['Parking (2 spaces)', 'Backup Generator', 'Borehole Water', 'Garden', 'Servant Quarters', 'Walk-in Closets', 'En-suite Bathrooms', 'Modern Kitchen', 'Dining Area', 'Security System']),
        waterAvailability: 'borehole',
        electricityAvailability: 'backup_generator',
        securityInfo: 'Secure compound with electric fence, CCTV, security guards, and intercom system.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2732,
        longitude: 36.7894,
        isFeatured: true,
        postedBy: admin.id
      },
      {
        title: 'Affordable Bedsitter in Westlands',
        description: 'Clean and well-maintained bedsitter in Westlands, perfect for young professionals. Features include tiled floors, built-in wardrobe, kitchenette, shared laundry area, parking available, and 24-hour security. Close to Westlands Mall, Sarit Centre, and public transport.',
        categoryId: categoryMap['Bedsitters'],
        monthlyRent: 25000,
        location: 'Westlands',
        town: 'Nairobi',
        estate: 'Westlands',
        landmark: 'Near Sarit Centre',
        bedrooms: 0,
        bathrooms: 1,
        amenities: JSON.stringify(['Parking Available', '24/7 Security', 'Built-in Wardrobe', 'Kitchenette', 'Tiled Floors', 'Shared Laundry', 'Water Tank', 'Balcony']),
        waterAvailability: 'constant',
        electricityAvailability: 'constant',
        securityInfo: 'Gated compound with security guard and CCTV cameras.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2636,
        longitude: 36.8062,
        isFeatured: true,
        postedBy: admin.id
      },
      {
        title: 'Cozy 1 Bedroom Apartment in Ruaka',
        description: 'Lovely 1-bedroom apartment in a modern development in Ruaka. Open plan living/dining area, modern kitchen, spacious bedroom with built-in wardrobe, balcony, allocated parking, lift access, borehole water, and backup power. Near Two Rivers Mall and Northern Bypass.',
        categoryId: categoryMap['One Bedroom'],
        monthlyRent: 45000,
        location: 'Ruaka',
        town: 'Nairobi',
        estate: 'Ruaka',
        landmark: 'Near Two Rivers Mall',
        bedrooms: 1,
        bathrooms: 1,
        amenities: JSON.stringify(['Allocated Parking', 'Lift Access', 'Borehole Water', 'Backup Generator', 'Balcony', 'Built-in Wardrobe', 'Modern Kitchen', 'Open Plan Living', '24/7 Security', 'Children Play Area']),
        waterAvailability: 'borehole',
        electricityAvailability: 'backup_generator',
        securityInfo: 'Gated community with biometric access, CCTV, and 24/7 security personnel.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.1958,
        longitude: 36.8073,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Single Room in Kahawa Wendani',
        description: 'Clean single room in a secure compound in Kahawa Wendani. Ideal for students or single professionals. Shared bathroom and kitchen facilities, water tank, electricity, and security guard. Close to Kenyatta University and Thika Superhighway.',
        categoryId: categoryMap['Single Rooms'],
        monthlyRent: 8000,
        location: 'Kahawa Wendani',
        town: 'Nairobi',
        estate: 'Kahawa Wendani',
        landmark: 'Near Kenyatta University',
        bedrooms: 0,
        bathrooms: 0,
        amenities: JSON.stringify(['Water Tank', 'Electricity', 'Security Guard', 'Shared Kitchen', 'Shared Bathroom', 'Parking Space', 'Near Public Transport']),
        waterAvailability: 'scheduled',
        electricityAvailability: 'constant',
        securityInfo: 'Compound with security guard and gate.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.1547,
        longitude: 36.9589,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Executive Studio Apartment in Upper Hill',
        description: 'Premium studio apartment in Upper Hill, perfect for corporate executives. Fully furnished with modern appliances, high-speed internet ready, work desk, king-size bed, smart TV, kitchenette, balcony with city views. Building amenities: gym, pool, conference rooms, restaurant, and concierge service.',
        categoryId: categoryMap['Studio Apartments'],
        monthlyRent: 120000,
        location: 'Upper Hill',
        town: 'Nairobi',
        estate: 'Upper Hill',
        landmark: 'Near NHIF Building',
        bedrooms: 0,
        bathrooms: 1,
        amenities: JSON.stringify(['Fully Furnished', 'High-speed Internet', 'Gym', 'Swimming Pool', 'Conference Rooms', 'Restaurant', 'Concierge', 'Balcony', 'City Views', 'Backup Power', 'Borehole Water', '24/7 Security', 'Lift Access', 'Allocated Parking']),
        waterAvailability: 'borehole',
        electricityAvailability: 'backup_generator',
        securityInfo: 'High-end security with biometric access, CCTV, security personnel, and concierge.',
        status: 'BOOKED',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2976,
        longitude: 36.8154,
        isFeatured: true,
        postedBy: admin.id
      },
      {
        title: '2 Bedroom Apartment in Syokimau',
        description: 'Modern 2-bedroom apartment in Syokimau along Mombasa Road. Spacious rooms, modern finishes, open kitchen, balcony, allocated parking, borehole water, backup generator, lift access, and 24/7 security. Easy access to SGR station, JKIA, and Expressway.',
        categoryId: categoryMap['Two Bedroom'],
        monthlyRent: 65000,
        location: 'Syokimau',
        town: 'Nairobi',
        estate: 'Syokimau',
        landmark: 'Near SGR Station',
        bedrooms: 2,
        bathrooms: 2,
        amenities: JSON.stringify(['Allocated Parking', 'Lift Access', 'Borehole Water', 'Backup Generator', 'Balcony', 'Modern Kitchen', 'En-suite Master', 'Built-in Wardrobes', '24/7 Security', 'Children Play Area', 'Near Expressway']),
        waterAvailability: 'borehole',
        electricityAvailability: 'backup_generator',
        securityInfo: 'Gated community with electric fence, CCTV, and 24/7 security guards.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.3647,
        longitude: 36.9245,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Self-Contained Room in Rongai',
        description: 'Spacious self-contained room in Ongata Rongai. Private bathroom and kitchenette, tiled floors, built-in wardrobe, water tank, electricity, and parking. Secure compound with caretaker. Near Magadi Road and public transport.',
        categoryId: categoryMap['Self-Contained Rooms'],
        monthlyRent: 12000,
        location: 'Ongata Rongai',
        town: 'Kajiado',
        estate: 'Ongata Rongai',
        landmark: 'Near Magadi Road',
        bedrooms: 0,
        bathrooms: 1,
        amenities: JSON.stringify(['Private Bathroom', 'Kitchenette', 'Built-in Wardrobe', 'Water Tank', 'Electricity', 'Parking', 'Tiled Floors', 'Security Guard']),
        waterAvailability: 'scheduled',
        electricityAvailability: 'constant',
        securityInfo: 'Compound with security guard and perimeter wall.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.4061,
        longitude: 36.7423,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Commercial Shop Space in CBD',
        description: 'Prime commercial retail space on ground floor in Nairobi CBD. High foot traffic area, large display windows, 3-phase power, water connection, washrooms, and storage area. Suitable for retail shop, supermarket, pharmacy, or restaurant. Flexible lease terms.',
        categoryId: categoryMap['Commercial Rental Spaces'],
        monthlyRent: 250000,
        location: 'Nairobi CBD',
        town: 'Nairobi',
        estate: 'CBD',
        landmark: 'Near Kencom Bus Station',
        bedrooms: 0,
        bathrooms: 2,
        amenities: JSON.stringify(['3-Phase Power', 'Water Connection', 'Large Display Windows', 'Washrooms', 'Storage Area', 'High Foot Traffic', 'Ground Floor', 'Parking Nearby', 'Security']),
        waterAvailability: 'constant',
        electricityAvailability: 'constant',
        securityInfo: 'Building security with guards and CCTV.',
        status: 'AVAILABLE',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2864,
        longitude: 36.8172,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Shared 2 Bedroom in Lavington',
        description: 'Room available in a shared 2-bedroom apartment in Lavington. You get one bedroom, share living room, kitchen, and bathroom. Fully furnished, WiFi included, water and electricity included, weekly cleaning service, secure parking. Ideal for professionals.',
        categoryId: categoryMap['Shared Accommodation'],
        monthlyRent: 35000,
        location: 'Lavington',
        town: 'Nairobi',
        estate: 'Lavington',
        landmark: 'Near Lavington Green Mall',
        bedrooms: 1,
        bathrooms: 1,
        amenities: JSON.stringify(['Fully Furnished', 'WiFi Included', 'Utilities Included', 'Weekly Cleaning', 'Secure Parking', 'Shared Kitchen', 'Shared Living Room', '24/7 Security', 'Backup Generator', 'Water Tank']),
        waterAvailability: 'constant',
        electricityAvailability: 'backup_generator',
        securityInfo: 'Gated community with security guards and CCTV.',
        status: 'OCCUPIED',
        contactPhone: '+254700000000',
        contactWhatsApp: '254700000000',
        latitude: -1.2756,
        longitude: 36.7689,
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: 'Bedsitter Near Chuka University Gate',
        description: 'Clean bedsitter a short walk from Chuka University gate in Ndagani. Tiled floor, kitchenette, private bathroom, reliable water, and secure compound. Ideal for students.',
        categoryId: categoryMap['Bedsitters'],
        monthlyRent: 6500,
        location: 'Ndagani',
        town: 'Ndagani',
        estate: 'Ndagani',
        landmark: 'Near Chuka University Main Gate',
        bedrooms: 0,
        bathrooms: 1,
        amenities: JSON.stringify(['Water Tank', 'Electricity', 'Security Guard', 'Kitchenette', 'Private Bathroom', 'Near Public Transport']),
        waterAvailability: 'constant',
        electricityAvailability: 'constant',
        securityInfo: 'Gated compound with caretaker.',
        status: 'AVAILABLE',
        contactPhone: '+254717063522',
        contactWhatsApp: '254717063522',
        isFeatured: true,
        postedBy: admin.id
      },
      {
        title: 'Single Room in Ndagani Chuka',
        description: 'Affordable single room in Ndagani near Chuka town. Shared facilities, reliable water, and easy access to transport and shops.',
        categoryId: categoryMap['Single Rooms'],
        monthlyRent: 3500,
        location: 'Ndagani',
        town: 'Ndagani',
        estate: 'Ndagani',
        landmark: 'Ndagani Market',
        bedrooms: 0,
        bathrooms: 0,
        amenities: JSON.stringify(['Water Tank', 'Electricity', 'Security Guard', 'Shared Bathroom', 'Near Public Transport']),
        waterAvailability: 'constant',
        electricityAvailability: 'constant',
        securityInfo: 'Secure compound.',
        status: 'AVAILABLE',
        contactPhone: '+254717063522',
        contactWhatsApp: '254717063522',
        isFeatured: false,
        postedBy: admin.id
      },
      {
        title: '1 Bedroom Apartment in Chuka Town',
        description: 'Spacious 1-bedroom apartment in Chuka town with balcony, parking, and reliable utilities. Suitable for professionals or couples.',
        categoryId: categoryMap['One Bedroom'],
        monthlyRent: 15000,
        location: 'Chuka Town',
        town: 'Chuka',
        estate: 'Chuka Town',
        landmark: 'Near Chuka Stage',
        bedrooms: 1,
        bathrooms: 1,
        amenities: JSON.stringify(['Parking', 'Balcony', 'Built-in Wardrobes', 'Modern Kitchen', '24/7 Security', 'Water Tank']),
        waterAvailability: 'constant',
        electricityAvailability: 'constant',
        securityInfo: 'Secure compound with gate.',
        status: 'AVAILABLE',
        contactPhone: '+254717063522',
        contactWhatsApp: '254717063522',
        isFeatured: false,
        postedBy: admin.id
      }
    ];

    let createdCount = 0;
    for (const propData of properties) {
      if (!propData.categoryId) continue;
      const [property, created] = await Property.findOrCreate({
        where: { title: propData.title },
        defaults: propData
      });

      if (created) {
        createdCount += 1;
        const images = [
          {
            propertyId: property.id,
            imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
            altText: `${property.title} - Living area`,
            isPrimary: true,
            displayOrder: 0
          },
          {
            propertyId: property.id,
            imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
            altText: `${property.title} - Interior`,
            isPrimary: false,
            displayOrder: 1
          }
        ];
        await PropertyImage.bulkCreate(images);
      }
    }

    console.log(`Seed complete. Created ${createdCount} new properties.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seed();
