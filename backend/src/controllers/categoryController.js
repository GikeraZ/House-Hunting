import { Category, Property } from '../models/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

export const getCategories = catchAsync(async (req, res, next) => {
  const includeInactive = req.query.includeInactive === 'true';
  
  const where = includeInactive ? {} : { isActive: true };
  
  const categories = await Category.findAll({
    where,
    order: [['displayOrder', 'ASC'], ['name', 'ASC']],
    include: [
      {
        model: Property,
        as: 'properties',
        attributes: [],
        where: { status: 'AVAILABLE' },
        required: false
      }
    ],
    attributes: {
      include: [
        [Category.sequelize.fn('COUNT', Category.sequelize.col('properties.id')), 'propertyCount']
      ]
    },
    group: ['Category.id']
  });
  
  res.json({
    success: true,
    data: { categories }
  });
});

export const getCategoryById = catchAsync(async (req, res, next) => {
  const category = await Category.findByPk(req.params.id);
  
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  
  res.json({
    success: true,
    data: { category }
  });
});

export const getCategoryBySlug = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({
    where: { slug: req.params.slug }
  });
  
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  
  res.json({
    success: true,
    data: { category }
  });
});

export const createCategory = catchAsync(async (req, res, next) => {
  const { name, description, icon, displayOrder } = req.body;
  
  const category = await Category.create({
    name,
    description,
    icon,
    displayOrder: displayOrder || 0
  });
  
  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: { category }
  });
});

export const updateCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByPk(req.params.id);
  
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  
  const { name, description, icon, displayOrder, isActive } = req.body;
  
  if (name) category.name = name;
  if (description !== undefined) category.description = description;
  if (icon !== undefined) category.icon = icon;
  if (displayOrder !== undefined) category.displayOrder = displayOrder;
  if (isActive !== undefined) category.isActive = isActive;
  
  await category.save();
  
  res.json({
    success: true,
    message: 'Category updated successfully',
    data: { category }
  });
});

export const deleteCategory = catchAsync(async (req, res, next) => {
  const category = await Category.findByPk(req.params.id);
  
  if (!category) {
    return next(new AppError('Category not found', 404));
  }
  
  // Check if category has properties
  const propertyCount = await Property.count({ where: { categoryId: category.id } });
  if (propertyCount > 0) {
    return next(new AppError('Cannot delete category with existing properties', 400));
  }
  
  await category.destroy();
  
  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
});