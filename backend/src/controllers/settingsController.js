import { WebsiteSettings } from '../models/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

export const getPublicSettings = catchAsync(async (req, res, next) => {
  const settings = await WebsiteSettings.findAll({
    where: { isPublic: true },
    attributes: ['key', 'value', 'type']
  });
  
  const settingsObj = {};
  settings.forEach(setting => {
    let value = setting.value;
    switch (setting.type) {
      case 'number':
        value = parseFloat(value);
        break;
      case 'boolean':
        value = value === 'true';
        break;
      case 'json':
        try {
          value = JSON.parse(value);
        } catch {
          value = null;
        }
        break;
    }
    settingsObj[setting.key] = value;
  });
  
  res.json({
    success: true,
    data: { settings: settingsObj }
  });
});

export const getAllSettings = catchAsync(async (req, res, next) => {
  const settings = await WebsiteSettings.findAll({
    order: [['key', 'ASC']]
  });
  
  res.json({
    success: true,
    data: { settings }
  });
});

export const getSettingByKey = catchAsync(async (req, res, next) => {
  const setting = await WebsiteSettings.findOne({
    where: { key: req.params.key }
  });
  
  if (!setting) {
    return next(new AppError('Setting not found', 404));
  }
  
  res.json({
    success: true,
    data: { setting }
  });
});

export const createSetting = catchAsync(async (req, res, next) => {
  const { key, value, type, description, isPublic } = req.body;
  
  const existing = await WebsiteSettings.findOne({ where: { key } });
  if (existing) {
    return next(new AppError('Setting with this key already exists', 400));
  }
  
  const setting = await WebsiteSettings.create({
    key,
    value,
    type: type || 'string',
    description,
    isPublic: isPublic || false
  });
  
  res.status(201).json({
    success: true,
    message: 'Setting created successfully',
    data: { setting }
  });
});

export const updateSetting = catchAsync(async (req, res, next) => {
  const setting = await WebsiteSettings.findOne({
    where: { key: req.params.key }
  });
  
  if (!setting) {
    return next(new AppError('Setting not found', 404));
  }
  
  const { value, type, description, isPublic } = req.body;
  
  if (value !== undefined) setting.value = value;
  if (type) setting.type = type;
  if (description !== undefined) setting.description = description;
  if (isPublic !== undefined) setting.isPublic = isPublic;
  
  await setting.save();
  
  res.json({
    success: true,
    message: 'Setting updated successfully',
    data: { setting }
  });
});

export const updateSettingsBulk = catchAsync(async (req, res, next) => {
  const { settings } = req.body;
  
  if (!Array.isArray(settings)) {
    return next(new AppError('Settings must be an array', 400));
  }
  
  const results = [];
  for (const settingData of settings) {
    const { key, value, type, description, isPublic } = settingData;
    
    let setting = await WebsiteSettings.findOne({ where: { key } });
    
    if (setting) {
      if (value !== undefined) setting.value = value;
      if (type) setting.type = type;
      if (description !== undefined) setting.description = description;
      if (isPublic !== undefined) setting.isPublic = isPublic;
      await setting.save();
    } else {
      setting = await WebsiteSettings.create({
        key,
        value,
        type: type || 'string',
        description,
        isPublic: isPublic || false
      });
    }
    
    results.push(setting);
  }
  
  res.json({
    success: true,
    message: 'Settings updated successfully',
    data: { settings: results }
  });
});

export const deleteSetting = catchAsync(async (req, res, next) => {
  const setting = await WebsiteSettings.findOne({
    where: { key: req.params.key }
  });
  
  if (!setting) {
    return next(new AppError('Setting not found', 404));
  }
  
  await setting.destroy();
  
  res.json({
    success: true,
    message: 'Setting deleted successfully'
  });
});