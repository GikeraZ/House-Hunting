import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ViewingRequest = sequelize.define('ViewingRequest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  propertyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'property_id',
    references: {
      model: 'properties',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'full_name',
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
  preferredDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'preferred_date'
  },
  preferredTime: {
    type: DataTypes.TIME,
    allowNull: true,
    field: 'preferred_time'
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  adminNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'admin_notes'
  },
  confirmedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'confirmed_at'
  },
  confirmedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'confirmed_by',
    references: {
      model: 'admins',
      key: 'id'
    }
  }
}, {
  tableName: 'viewing_requests',
  indexes: [
    { fields: ['property_id'] },
    { fields: ['status'] },
    { fields: ['preferred_date'] },
    { fields: ['created_at'] }
  ]
});

export default ViewingRequest;