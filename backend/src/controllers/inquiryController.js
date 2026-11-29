import { Op } from 'sequelize';
import { Inquiry, Property } from '../models/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';
import { appConfig } from '../config/index.js';

export const createInquiry = catchAsync(async (req, res, next) => {
  const { propertyId, name, phone, email, message, inquiryType } = req.body;
  
  const property = await Property.findByPk(propertyId);
  if (!property) {
    return next(new AppError('Property not found', 404));
  }
  
  const inquiry = await Inquiry.create({
    propertyId,
    name,
    phone,
    email,
    message,
    inquiryType: inquiryType || 'general'
  });
  
  // Generate WhatsApp message
  const whatsappMessage = generateWhatsAppMessage(property, inquiry);
  
  res.status(201).json({
    success: true,
    message: 'Inquiry submitted successfully',
    data: {
      inquiry,
      whatsappUrl: `https://wa.me/${appConfig.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    }
  });
});

export const createContactInquiry = catchAsync(async (req, res, next) => {
  const { name, phone, email, subject, message } = req.body;

  const inquiry = await Inquiry.create({
    name,
    phone,
    email,
    message: `Subject: ${subject}\n\n${message}`,
    inquiryType: 'general'
  });

  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: { inquiry }
  });
});

export const getInquiries = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const offset = (page - 1) * limit;
  
  const where = {};
  if (req.query.status) where.status = req.query.status;
  if (req.query.propertyId) where.propertyId = req.query.propertyId;
  if (req.query.inquiryType) where.inquiryType = req.query.inquiryType;
  if (req.query.search) {
    const search = `%${req.query.search}%`;
    where[Op.or] = [
      { name: { [Op.like]: search } },
      { phone: { [Op.like]: search } },
      { email: { [Op.like]: search } },
      { message: { [Op.like]: search } },
      { '$property.title$': { [Op.like]: search } }
    ];
  }

  const sortFields = {
    created_at: 'created_at',
    name: 'name',
    phone: 'phone',
    status: 'status'
  };
  const sortField = sortFields[req.query.sortBy] || 'created_at';
  const sortOrder = req.query.sortOrder === 'ASC' ? 'ASC' : 'DESC';
  
  const { count, rows } = await Inquiry.findAndCountAll({
    where,
    include: [
      {
        model: Property,
        as: 'property',
        attributes: ['id', 'title', 'referenceNumber', 'location', 'monthlyRent', 'status'],
        required: false
      },
      {
        model: Inquiry.sequelize.models.Admin,
        as: 'repliedByAdmin',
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
      inquiries: rows,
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

export const getInquiryById = catchAsync(async (req, res, next) => {
  const inquiry = await Inquiry.findByPk(req.params.id, {
    include: [
      {
        model: Property,
        as: 'property',
        attributes: ['id', 'title', 'referenceNumber', 'location', 'monthlyRent', 'status', 'contactPhone', 'contactWhatsApp']
      },
      {
        model: Inquiry.sequelize.models.Admin,
        as: 'repliedByAdmin',
        attributes: ['id', 'fullName']
      }
    ]
  });
  
  if (!inquiry) {
    return next(new AppError('Inquiry not found', 404));
  }
  
  res.json({
    success: true,
    data: { inquiry }
  });
});

export const updateInquiryStatus = catchAsync(async (req, res, next) => {
  const inquiry = await Inquiry.findByPk(req.params.id);
  
  if (!inquiry) {
    return next(new AppError('Inquiry not found', 404));
  }
  
  const { status, adminNotes } = req.body;
  
  if (!['new', 'read', 'replied', 'closed'].includes(status)) {
    return next(new AppError('Invalid status', 400));
  }
  
  inquiry.status = status;
  if (adminNotes !== undefined) inquiry.adminNotes = adminNotes;
  
  if (status === 'replied') {
    inquiry.repliedAt = new Date();
    inquiry.repliedBy = req.admin.id;
  }
  
  await inquiry.save();
  
  res.json({
    success: true,
    message: 'Inquiry status updated successfully',
    data: { inquiry }
  });
});

export const deleteInquiry = catchAsync(async (req, res, next) => {
  const inquiry = await Inquiry.findByPk(req.params.id);
  
  if (!inquiry) {
    return next(new AppError('Inquiry not found', 404));
  }
  
  await inquiry.destroy();
  
  res.json({
    success: true,
    message: 'Inquiry deleted successfully'
  });
});

export const getInquiryStats = catchAsync(async (req, res, next) => {
  const [total, newCount, readCount, repliedCount, closedCount] = await Promise.all([
    Inquiry.count(),
    Inquiry.count({ where: { status: 'new' } }),
    Inquiry.count({ where: { status: 'read' } }),
    Inquiry.count({ where: { status: 'replied' } }),
    Inquiry.count({ where: { status: 'closed' } })
  ]);
  
  res.json({
    success: true,
    data: {
      stats: { total, new: newCount, read: readCount, replied: repliedCount, closed: closedCount }
    }
  });
});

function generateWhatsAppMessage(property, inquiry) {
  return `Hello! I'm interested in your property:

*Property:* ${property.title}
*Reference:* ${property.referenceNumber}
*Location:* ${property.location}, ${property.town}
*Price:* KSh ${property.monthlyRent.toLocaleString()}/month
*Category:* ${property.category?.name || 'N/A'}

*My Details:*
Name: ${inquiry.name}
Phone: ${inquiry.phone}
${inquiry.email ? `Email: ${inquiry.email}` : ''}
${inquiry.message ? `Message: ${inquiry.message}` : ''}

Please contact me for more information or to arrange a viewing.`;
}