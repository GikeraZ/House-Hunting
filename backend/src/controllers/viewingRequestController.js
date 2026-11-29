import { Op } from 'sequelize';
import { ViewingRequest, Property } from '../models/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

export const createViewingRequest = catchAsync(async (req, res, next) => {
  const { propertyId, fullName, phone, email, preferredDate, preferredTime, message } = req.body;
  
  const property = await Property.findByPk(propertyId);
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  if (property.status !== 'AVAILABLE') {
    return next(new AppError('Property is not available for viewing', 400));
  }
  
  const viewingRequest = await ViewingRequest.create({
    propertyId,
    fullName,
    phone,
    email,
    preferredDate,
    preferredTime,
    message
  });
  
  res.status(201).json({
    success: true,
    message: 'Viewing request submitted successfully',
    data: { viewingRequest }
  });
});

export const getViewingRequests = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const offset = (page - 1) * limit;
  
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.propertyId) where.propertyId = req.query.propertyId;
  if (req.query.search) {
    const search = `%${req.query.search}%`;
    where[Op.or] = [
      { fullName: { [Op.like]: search } },
      { phone: { [Op.like]: search } },
      { email: { [Op.like]: search } },
      { message: { [Op.like]: search } },
      { '$property.title$': { [Op.like]: search } }
    ];
  }

  const sortFields = {
    created_at: 'created_at',
    fullName: 'fullName',
    phone: 'phone',
    status: 'status',
    preferredDate: 'preferredDate'
  };
  const sortField = sortFields[req.query.sortBy] || 'created_at';
  const sortOrder = req.query.sortOrder === 'ASC' ? 'ASC' : 'DESC';
  
  const { count, rows } = await ViewingRequest.findAndCountAll({
    where,
    include: [
      {
        model: Property,
        as: 'property',
        attributes: ['id', 'title', 'referenceNumber', 'location', 'monthlyRent', 'status'],
        required: false
      },
      {
        model: ViewingRequest.sequelize.models.Admin,
        as: 'confirmedByAdmin',
        attributes: ['id', 'fullName'],
        required: false
      }
    ],
    order: [[sortField, sortOrder]],
    limit,
    offset,
    distinct: true
  });
  
  const totalPages = Math.ceil(count / limit);
  
  res.json({
    success: true,
    data: {
      viewingRequests: rows,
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

export const getViewingRequestById = catchAsync(async (req, res, next) => {
  const viewingRequest = await ViewingRequest.findByPk(req.params.id, {
    include: [
      {
        model: Property,
        as: 'property',
        attributes: ['id', 'title', 'referenceNumber', 'location', 'monthlyRent', 'status', 'contactPhone', 'contactWhatsApp']
      },
      {
        model: ViewingRequest.sequelize.models.Admin,
        as: 'confirmedByAdmin',
        attributes: ['id', 'fullName']
      }
    ]
  });
  
  if (!viewingRequest) {
    return next(new AppError('Viewing request not found', 404));
  }
  
  res.json({
    success: true,
    data: { viewingRequest }
  });
});

export const updateViewingRequestStatus = catchAsync(async (req, res, next) => {
  const viewingRequest = await ViewingRequest.findByPk(req.params.id);
  
  if (!viewingRequest) {
    return next(new AppError('Viewing request not found', 404));
  }
  
  const { status, adminNotes } = req.body;
  
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return next(new AppError('Invalid status', 400));
  }
  
  viewingRequest.status = status;
  if (adminNotes !== undefined) viewingRequest.adminNotes = adminNotes;
  
  if (status === 'confirmed') {
    viewingRequest.confirmedAt = new Date();
    viewingRequest.confirmedBy = req.admin.id;
  }
  
  await viewingRequest.save();
  
  res.json({
    success: true,
    message: 'Viewing request status updated successfully',
    data: { viewingRequest }
  });
});

export const deleteViewingRequest = catchAsync(async (req, res, next) => {
  const viewingRequest = await ViewingRequest.findByPk(req.params.id);
  
  if (!viewingRequest) {
    return next(new AppError('Viewing request not found', 404));
  }
  
  await viewingRequest.destroy();
  
  res.json({
    success: true,
    message: 'Viewing request deleted successfully'
  });
});

export const getViewingRequestStats = catchAsync(async (req, res, next) => {
  const [total, pending, confirmed, completed, cancelled] = await Promise.all([
    ViewingRequest.count(),
    ViewingRequest.count({ where: { status: 'pending' } }),
    ViewingRequest.count({ where: { status: 'confirmed' } }),
    ViewingRequest.count({ where: { status: 'completed' } }),
    ViewingRequest.count({ where: { status: 'cancelled' } })
  ]);
  
  res.json({
    success: true,
    data: {
      stats: { total, pending, confirmed, completed, cancelled }
    }
  });
});