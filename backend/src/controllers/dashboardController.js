import { Property, Inquiry, ViewingRequest, Category, Admin } from '../models/index.js';
import { Op } from 'sequelize';
import { catchAsync } from '../middleware/errorHandler.js';

export const getDashboardStats = catchAsync(async (req, res, next) => {
  const [
    totalProperties,
    availableProperties,
    bookedProperties,
    occupiedProperties,
    totalInquiries,
    newInquiries,
    totalViewingRequests,
    newViewingRequests,
    totalCategories,
    totalAdmins
  ] = await Promise.all([
    Property.count(),
    Property.count({ where: { status: 'AVAILABLE' } }),
    Property.count({ where: { status: 'BOOKED' } }),
    Property.count({ where: { status: 'OCCUPIED' } }),
    Inquiry.count(),
    Inquiry.count({ where: { status: 'new' } }),
    ViewingRequest.count(),
    ViewingRequest.count({ where: { status: 'pending' } }),
    Category.count({ where: { isActive: true } }),
    Admin.count({ where: { isActive: true } })
  ]);
  
  // Recent properties
  const recentProperties = await Property.findAll({
    limit: 5,
    order: [['created_at', 'DESC']],
    include: [
      { model: Category, as: 'category', attributes: ['name'] },
      { model: Property.sequelize.models.PropertyImage, as: 'images', where: { isPrimary: true }, required: false, attributes: ['imageUrl'], limit: 1 }
    ]
  });
  
  // Recent inquiries
  const recentInquiries = await Inquiry.findAll({
    limit: 5,
    order: [['created_at', 'DESC']],
    include: [
      { model: Property, as: 'property', attributes: ['title', 'referenceNumber'] }
    ]
  });
  
  // Recent viewing requests
  const recentViewingRequests = await ViewingRequest.findAll({
    limit: 5,
    order: [['created_at', 'DESC']],
    include: [
      { model: Property, as: 'property', attributes: ['title', 'referenceNumber'] }
    ]
  });
  
  // Properties by category
  const propertiesByCategory = await Property.findAll({
    attributes: [
      'categoryId',
      [Property.sequelize.fn('COUNT', Property.sequelize.col('Property.id')), 'count']
    ],
    include: [
      { model: Category, as: 'category', attributes: ['name'] }
    ],
    group: ['Property.category_id', 'category.id'],
    raw: true
  });
  
  // Properties by status
  const propertiesByStatus = await Property.findAll({
    attributes: [
      'status',
      [Property.sequelize.fn('COUNT', Property.sequelize.col('Property.id')), 'count']
    ],
    group: ['status'],
    raw: true
  });
  
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const recentPropertiesForTrends = await Property.findAll({
    attributes: ['created_at'],
    where: {
      created_at: { [Op.gte]: sixMonthsAgo }
    },
    raw: true
  });

  const trendCounts = {};
  recentPropertiesForTrends.forEach(({ created_at }) => {
    const month = new Date(created_at).toISOString().slice(0, 7);
    trendCounts[month] = (trendCounts[month] || 0) + 1;
  });
  const monthlyTrends = Object.entries(trendCounts)
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month));
  
  res.json({
    success: true,
    data: {
      stats: {
        properties: {
          total: totalProperties,
          available: availableProperties,
          booked: bookedProperties,
          occupied: occupiedProperties
        },
        inquiries: {
          total: totalInquiries,
          new: newInquiries
        },
        viewingRequests: {
          total: totalViewingRequests,
          new: newViewingRequests
        },
        categories: totalCategories,
        admins: totalAdmins
      },
      recentActivity: {
        properties: recentProperties,
        inquiries: recentInquiries,
        viewingRequests: recentViewingRequests
      },
      charts: {
        propertiesByCategory,
        propertiesByStatus,
        monthlyTrends
      }
    }
  });
});

export const getQuickStats = catchAsync(async (req, res, next) => {
  const [
    totalProperties,
    availableProperties,
    totalInquiries,
    newInquiries,
    totalViewingRequests,
    pendingViewingRequests
  ] = await Promise.all([
    Property.count(),
    Property.count({ where: { status: 'AVAILABLE' } }),
    Inquiry.count(),
    Inquiry.count({ where: { status: 'new' } }),
    ViewingRequest.count(),
    ViewingRequest.count({ where: { status: 'pending' } })
  ]);
  
  res.json({
    success: true,
    data: {
      totalProperties,
      availableProperties,
      totalInquiries,
      newInquiries,
      totalViewingRequests,
      pendingViewingRequests
    }
  });
});