import { Op } from 'sequelize';
import {
  Property,
  PropertyImage,
  Category,
  Admin
} from '../models/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

const buildPropertyWhereClause = async (query) => {
  const where = {};
  const andConditions = [];
  
  // Default to only available properties for public queries
  if (!query.includeAllStatuses) {
    where.status = 'AVAILABLE';
  } else if (query.status) {
    where.status = query.status;
  }
  
  // Handle categorySlug by looking up the category first
  if (query.categorySlug) {
    const category = await Category.findOne({
      where: { slug: query.categorySlug },
      attributes: ['id']
    });
    if (category) {
      where.categoryId = category.id;
    }
  } else if (query.categoryId) {
    where.categoryId = query.categoryId;
  }
  
  if (query.town) {
    where.town = { [Op.like]: `%${query.town}%` };
  }
  
  if (query.location) {
    andConditions.push({
      [Op.or]: [
        { location: { [Op.like]: `%${query.location}%` } },
        { estate: { [Op.like]: `%${query.location}%` } },
        { landmark: { [Op.like]: `%${query.location}%` } }
      ]
    });
  }
  
  if (query.minPrice || query.maxPrice) {
    where.monthlyRent = {};
    if (query.minPrice) where.monthlyRent[Op.gte] = parseFloat(query.minPrice);
    if (query.maxPrice) where.monthlyRent[Op.lte] = parseFloat(query.maxPrice);
  }
  
  if (query.bedrooms !== undefined && query.bedrooms !== '') {
    where.bedrooms = query.bedrooms;
  }
  
  if (query.search) {
    andConditions.push({
      [Op.or]: [
        { title: { [Op.like]: `%${query.search}%` } },
        { description: { [Op.like]: `%${query.search}%` } },
        { location: { [Op.like]: `%${query.search}%` } },
        { town: { [Op.like]: `%${query.search}%` } },
        { estate: { [Op.like]: `%${query.search}%` } },
        { landmark: { [Op.like]: `%${query.search}%` } },
        { referenceNumber: { [Op.like]: `%${query.search}%` } }
      ]
    });
  }

  if (andConditions.length > 0) {
    where[Op.and] = andConditions;
  }
  
  return where;
};

const getSortOrder = (sortBy, sortOrder) => {
  const allowedSortFields = ['created_at', 'monthly_rent', 'views_count', 'title', 'posted_date'];
  const field = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
  const order = sortOrder === 'ASC' ? 'ASC' : 'DESC';
  return [[field, order]];
};

export const getProperties = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 12, 50);
  const offset = (page - 1) * limit;
  
  const where = await buildPropertyWhereClause(req.query);
  
  const { count, rows } = await Property.findAndCountAll({
    where,
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug', 'icon']
      },
      {
        model: PropertyImage,
        as: 'images',
        where: { isPrimary: true },
        required: false,
        attributes: ['id', 'imageUrl', 'altText'],
        limit: 1
      },
      {
        model: Admin,
        as: 'postedByAdmin',
        attributes: ['id', 'fullName', 'phone']
      }
    ],
    order: getSortOrder(req.query.sortBy, req.query.sortOrder),
    limit,
    offset,
    distinct: true
  });
  
  const totalPages = Math.ceil(count / limit);
  
  res.json({
    success: true,
    data: {
      properties: rows,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }
  });
});

export const getFeaturedProperties = catchAsync(async (req, res, next) => {
  const limit = parseInt(req.query.limit) || 6;
  
  const properties = await Property.findAll({
    where: {
      status: 'AVAILABLE',
      isFeatured: true
    },
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug', 'icon']
      },
      {
        model: PropertyImage,
        as: 'images',
        where: { isPrimary: true },
        required: false,
        attributes: ['id', 'imageUrl', 'altText'],
        limit: 1
      }
    ],
    order: [['created_at', 'DESC']],
    limit
  });
  
  res.json({
    success: true,
    data: { properties }
  });
});

export const getPropertyById = catchAsync(async (req, res, next) => {
  const property = await Property.findByPk(req.params.id, {
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug', 'icon']
      },
      {
        model: PropertyImage,
        as: 'images',
        attributes: ['id', 'imageUrl', 'altText', 'isPrimary', 'displayOrder'],
        order: [['isPrimary', 'DESC'], ['displayOrder', 'ASC']]
      },
      {
        model: Admin,
        as: 'postedByAdmin',
        attributes: ['id', 'fullName', 'phone', 'email']
      }
    ]
  });
  
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  // Increment view count
  await property.increment('viewsCount');
  
  res.json({
    success: true,
    data: { property }
  });
});

export const getPropertyBySlug = catchAsync(async (req, res, next) => {
  const property = await Property.findOne({
    where: { slug: req.params.slug },
    include: [
      {
        model: Category,
        as: 'category',
        attributes: ['id', 'name', 'slug', 'icon']
      },
      {
        model: PropertyImage,
        as: 'images',
        attributes: ['id', 'imageUrl', 'altText', 'isPrimary', 'displayOrder'],
        order: [['isPrimary', 'DESC'], ['displayOrder', 'ASC']]
      },
      {
        model: Admin,
        as: 'postedByAdmin',
        attributes: ['id', 'fullName', 'phone', 'email']
      }
    ]
  });
  
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  // Increment view count
  await property.increment('viewsCount');
  
  res.json({
    success: true,
    data: { property }
  });
});

export const createProperty = catchAsync(async (req, res, next) => {
  const {
    title,
    description,
    categoryId,
    monthlyRent,
    location,
    town,
    estate,
    landmark,
    bedrooms,
    bathrooms,
    amenities,
    waterAvailability,
    electricityAvailability,
    securityInfo,
    status,
    contactPhone,
    contactWhatsApp,
    latitude,
    longitude,
    isFeatured
  } = req.body;
  
  // Verify category exists
  const category = await Category.findByPk(categoryId);
  if (!category) {
    return next(new AppError('Category not found', 400));
  }
  
  const property = await Property.create({
    title,
    description,
    categoryId,
    monthlyRent,
    location,
    town,
    estate,
    landmark,
    bedrooms: bedrooms || 0,
    bathrooms: bathrooms || 0,
    amenities: amenities ? JSON.stringify(amenities) : null,
    waterAvailability: waterAvailability || 'constant',
    electricityAvailability: electricityAvailability || 'constant',
    securityInfo,
    status: status || 'AVAILABLE',
    contactPhone,
    contactWhatsApp,
    latitude,
    longitude,
    isFeatured: isFeatured || false,
    postedBy: req.admin.id
  });
  
  // Handle images if provided
  if (req.body.images && Array.isArray(req.body.images)) {
    for (let i = 0; i < req.body.images.length; i++) {
      await PropertyImage.create({
        propertyId: property.id,
        imageUrl: req.body.images[i].url,
        altText: req.body.images[i].altText || `${title} - Image ${i + 1}`,
        isPrimary: req.body.images[i].isPrimary ?? i === 0,
        displayOrder: i,
        storagePublicId: req.body.images[i].publicId
      });
    }
  }
  
  const createdProperty = await Property.findByPk(property.id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug', 'icon'] },
      { model: PropertyImage, as: 'images', attributes: ['id', 'imageUrl', 'altText', 'isPrimary', 'displayOrder'] }
    ]
  });
  
  res.status(201).json({
    success: true,
    message: 'Property created successfully',
    data: { property: createdProperty }
  });
});

export const updateProperty = catchAsync(async (req, res, next) => {
  const property = await Property.findByPk(req.params.id);
  
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  const {
    title,
    description,
    categoryId,
    monthlyRent,
    location,
    town,
    estate,
    landmark,
    bedrooms,
    bathrooms,
    amenities,
    waterAvailability,
    electricityAvailability,
    securityInfo,
    status,
    contactPhone,
    contactWhatsApp,
    latitude,
    longitude,
    isFeatured
  } = req.body;
  
  if (categoryId) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return next(new AppError('Category not found', 400));
    }
    property.categoryId = categoryId;
  }
  
  if (title) property.title = title;
  if (description) property.description = description;
  if (monthlyRent) property.monthlyRent = monthlyRent;
  if (location) property.location = location;
  if (town) property.town = town;
  if (estate !== undefined) property.estate = estate;
  if (landmark !== undefined) property.landmark = landmark;
  if (bedrooms !== undefined) property.bedrooms = bedrooms;
  if (bathrooms !== undefined) property.bathrooms = bathrooms;
  if (amenities) property.amenities = JSON.stringify(amenities);
  if (waterAvailability) property.waterAvailability = waterAvailability;
  if (electricityAvailability) property.electricityAvailability = electricityAvailability;
  if (securityInfo !== undefined) property.securityInfo = securityInfo;
  if (status) property.status = status;
  if (contactPhone !== undefined) property.contactPhone = contactPhone;
  if (contactWhatsApp !== undefined) property.contactWhatsApp = contactWhatsApp;
  if (latitude !== undefined) property.latitude = latitude === '' ? null : latitude;
  if (longitude !== undefined) property.longitude = longitude === '' ? null : longitude;
  if (isFeatured !== undefined) property.isFeatured = isFeatured;
  
  await property.save();
  
  // Handle images update if provided
  if (req.body.images && Array.isArray(req.body.images)) {
    // Delete existing images not in the new list
    const newImageIds = req.body.images
      .filter(img => img.id)
      .map(img => img.id);
    
    await PropertyImage.destroy({
      where: {
        propertyId: property.id,
        id: { [Op.notIn]: newImageIds.length > 0 ? newImageIds : [0] }
      }
    });
    
    // Update or create images
    for (let i = 0; i < req.body.images.length; i++) {
      const imgData = req.body.images[i];
      if (imgData.id) {
        await PropertyImage.update(
          {
            imageUrl: imgData.url,
            altText: imgData.altText,
            isPrimary: imgData.isPrimary || i === 0,
            displayOrder: i,
            storagePublicId: imgData.publicId
          },
          { where: { id: imgData.id, propertyId: property.id } }
        );
      } else {
        await PropertyImage.create({
          propertyId: property.id,
          imageUrl: imgData.url,
          altText: imgData.altText || `${property.title} - Image ${i + 1}`,
          isPrimary: imgData.isPrimary || i === 0,
          displayOrder: i,
          storagePublicId: imgData.publicId
        });
      }
    }
  }
  
  const updatedProperty = await Property.findByPk(property.id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug', 'icon'] },
      { model: PropertyImage, as: 'images', attributes: ['id', 'imageUrl', 'altText', 'isPrimary', 'displayOrder'] }
    ]
  });
  
  res.json({
    success: true,
    message: 'Property updated successfully',
    data: { property: updatedProperty }
  });
});

export const deleteProperty = catchAsync(async (req, res, next) => {
  const property = await Property.findByPk(req.params.id);
  
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  await property.destroy();
  
  res.json({
    success: true,
    message: 'Property deleted successfully'
  });
});

export const updatePropertyStatus = catchAsync(async (req, res, next) => {
  const property = await Property.findByPk(req.params.id);
  
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  const { status } = req.body;
  
  if (!['AVAILABLE', 'BOOKED', 'OCCUPIED'].includes(status)) {
    return next(new AppError('Invalid status', 400));
  }
  
  property.status = status;
  await property.save();
  
  res.json({
    success: true,
    message: `Property status updated to ${status}`,
    data: { property }
  });
});

export const getPropertyStats = catchAsync(async (req, res, next) => {
  const [total, available, booked, occupied] = await Promise.all([
    Property.count(),
    Property.count({ where: { status: 'AVAILABLE' } }),
    Property.count({ where: { status: 'BOOKED' } }),
    Property.count({ where: { status: 'OCCUPIED' } })
  ]);
  
  res.json({
    success: true,
    data: {
      stats: { total, available, booked, occupied }
    }
  });
});