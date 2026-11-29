import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const WebsiteSettings = sequelize.define('WebsiteSettings', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  key: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true
  },
  value: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('string', 'number', 'boolean', 'json'),
    defaultValue: 'string'
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_public',
    comment: 'Whether this setting can be accessed by frontend without auth'
  }
}, {
  tableName: 'website_settings',
  timestamps: true
});

export default WebsiteSettings;