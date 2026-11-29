import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Inquiry = sequelize.define('Inquiry', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  propertyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'property_id',
    references: {
      model: 'properties',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [2, 100]
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      notEmpty: true,
      is: /^\+?[0-9][0-9\s().-]{7,19}$/
    }
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  inquiryType: {
    type: DataTypes.ENUM('general', 'viewing', 'whatsapp'),
    defaultValue: 'general',
    field: 'inquiry_type'
  },
  status: {
    type: DataTypes.ENUM('new', 'read', 'replied', 'closed'),
    defaultValue: 'new'
  },
  adminNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'admin_notes'
  },
  repliedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'replied_at'
  },
  repliedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'replied_by',
    references: {
      model: 'admins',
      key: 'id'
    }
  }
}, {
  tableName: 'inquiries',
  indexes: [
    { fields: ['property_id'] },
    { fields: ['status'] },
    { fields: ['created_at'] }
  ]
});

export default Inquiry;