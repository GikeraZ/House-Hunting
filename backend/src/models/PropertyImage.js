import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PropertyImage = sequelize.define('PropertyImage', {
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
  imageUrl: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'image_url'
  },
  cloudinaryPublicId: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'cloudinary_public_id'
  },
  altText: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'alt_text'
  },
  isPrimary: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_primary'
  },
  displayOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'display_order'
  }
}, {
  tableName: 'property_images',
  indexes: [
    { fields: ['property_id'] },
    { fields: ['is_primary'] }
  ]
});

export default PropertyImage;