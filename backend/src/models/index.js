import Admin from './Admin.js';
import Category from './Category.js';
import Property from './Property.js';
import PropertyImage from './PropertyImage.js';
import Inquiry from './Inquiry.js';
import ViewingRequest from './ViewingRequest.js';
import WebsiteSettings from './WebsiteSettings.js';

// Associations
Category.hasMany(Property, { foreignKey: 'categoryId', as: 'properties' });
Property.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Property.hasMany(PropertyImage, { foreignKey: 'propertyId', as: 'images', onDelete: 'CASCADE' });
PropertyImage.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

Admin.hasMany(Property, { foreignKey: 'postedBy', as: 'properties' });
Property.belongsTo(Admin, { foreignKey: 'postedBy', as: 'postedByAdmin' });

Property.hasMany(Inquiry, { foreignKey: 'propertyId', as: 'inquiries', onDelete: 'CASCADE' });
Inquiry.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

Admin.hasMany(Inquiry, { foreignKey: 'repliedBy', as: 'repliedInquiries' });
Inquiry.belongsTo(Admin, { foreignKey: 'repliedBy', as: 'repliedByAdmin' });

Property.hasMany(ViewingRequest, { foreignKey: 'propertyId', as: 'viewingRequests', onDelete: 'CASCADE' });
ViewingRequest.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

Admin.hasMany(ViewingRequest, { foreignKey: 'confirmedBy', as: 'confirmedViewingRequests' });
ViewingRequest.belongsTo(Admin, { foreignKey: 'confirmedBy', as: 'confirmedByAdmin' });

export {
  Admin,
  Category,
  Property,
  PropertyImage,
  Inquiry,
  ViewingRequest,
  WebsiteSettings
};