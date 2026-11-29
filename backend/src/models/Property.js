import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import slugify from 'slugify';

const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  referenceNumber: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    field: 'reference_number',
    comment: 'Unique property reference like HH-2024-001'
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [5, 200]
    }
  },
  slug: {
    type: DataTypes.STRING(220),
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'category_id',
    references: {
      model: 'categories',
      key: 'id'
    }
  },
  monthlyRent: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'monthly_rent',
    validate: {
      min: 0
    }
  },
  location: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  town: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  estate: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  landmark: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  bedrooms: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 20
    }
  },
  bathrooms: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 20
    }
  },
  amenities: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of amenities'
  },
  waterAvailability: {
    type: DataTypes.ENUM('constant', 'scheduled', 'borehole', 'none'),
    defaultValue: 'constant',
    field: 'water_availability'
  },
  electricityAvailability: {
    type: DataTypes.ENUM('constant', 'backup_generator', 'solar', 'none'),
    defaultValue: 'constant',
    field: 'electricity_availability'
  },
  securityInfo: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'security_info'
  },
  status: {
    type: DataTypes.ENUM('AVAILABLE', 'BOOKED', 'OCCUPIED'),
    defaultValue: 'AVAILABLE',
    allowNull: false
  },
  contactPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'contact_phone'
  },
  contactWhatsApp: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'contact_whatsapp'
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_featured'
  },
  viewsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'views_count'
  },
  postedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'posted_by',
    references: {
      model: 'admins',
      key: 'id'
    }
  },
  postedDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'posted_date'
  }
}, {
  tableName: 'properties',
  indexes: [
    { fields: ['status'] },
    { fields: ['category_id'] },
    { fields: ['town'] },
    { fields: ['monthly_rent'] },
    { fields: ['is_featured'] },
    { fields: ['reference_number'] }
  ],
  hooks: {
    beforeValidate: (property) => {
      if (property.title && !property.slug) {
        property.slug = slugify(property.title, { lower: true, strict: true });
      }
      if (!property.referenceNumber) {
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        property.referenceNumber = `HH-${year}-${random}`;
      }
    }
  }
});

export default Property;