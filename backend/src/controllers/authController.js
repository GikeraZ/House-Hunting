import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/index.js';
import { jwtConfig } from '../config/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

const generateToken = (admin) => {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );
};

export const register = catchAsync(async (req, res, next) => {
  const { username, email, password, fullName, phone } = req.body;
  
  const existingAdmin = await Admin.findOne({
    where: {
      email: email.toLowerCase()
    }
  });
  
  if (existingAdmin) {
    return next(new AppError('Email already registered', 400));
  }
  
  const existingUsername = await Admin.findOne({
    where: { username }
  });
  
  if (existingUsername) {
    return next(new AppError('Username already taken', 400));
  }
  
  const hashedPassword = await bcrypt.hash(password, 12);
  
  const admin = await Admin.create({
    username,
    email: email.toLowerCase(),
    password: hashedPassword,
    fullName,
    phone,
    role: 'admin'
  });
  
  const token = generateToken(admin);
  
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role
      },
      token
    }
  });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  
  const admin = await Admin.findOne({
    where: { email: email.toLowerCase() }
  });
  
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return next(new AppError('Invalid email or password', 401));
  }
  
  if (!admin.isActive) {
    return next(new AppError('Account is deactivated', 401));
  }
  
  admin.lastLogin = new Date();
  await admin.save();
  
  const token = generateToken(admin);
  
  res.json({
    success: true,
    message: 'Login successful',
    data: {
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        phone: admin.phone
      },
      token
    }
  });
});

export const getMe = catchAsync(async (req, res, next) => {
  const admin = await Admin.findByPk(req.admin.id, {
    attributes: { exclude: ['password'] }
  });
  
  res.json({
    success: true,
    data: { admin }
  });
});

export const updateProfile = catchAsync(async (req, res, next) => {
  const { fullName, phone } = req.body;
  
  const admin = await Admin.findByPk(req.admin.id);
  
  if (fullName) admin.fullName = fullName;
  if (phone !== undefined) admin.phone = phone;
  
  await admin.save();
  
  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        phone: admin.phone,
        role: admin.role
      }
    }
  });
});

export const changePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  
  const admin = await Admin.findByPk(req.admin.id);
  
  if (!(await bcrypt.compare(currentPassword, admin.password))) {
    return next(new AppError('Current password is incorrect', 400));
  }
  
  admin.password = await bcrypt.hash(newPassword, 12);
  await admin.save();
  
  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

export const logout = catchAsync(async (req, res, next) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});