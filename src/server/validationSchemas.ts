import { z } from 'zod';

export const inquirySchema = z.object({
  name: z.string().trim().min(1, 'Valid name is required.').max(200, 'Name is too long.'),
  email: z.string().trim().max(128, 'Email is too long.').optional(),
  note: z.string().trim().min(1, 'Message note is required.').max(4000, 'Message is too long.'),
});

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be between 6 and 128 characters.')
    .max(128, 'Password must be between 6 and 128 characters.'),
  displayName: z.string().trim().max(100, 'Display name is too long.').optional(),
  receivePlatformUpdates: z.boolean().optional().default(true),
  receiveBlogUpdates: z.boolean().optional().default(true),
  siteUrl: z.string().trim().max(512).optional(),
});

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'Email and password are required.')
    .max(128, 'Email is too long.')
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(128, 'Password is too long.'),
});

export const updateProfileSchema = z.object({
  uid: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{1,128}$/, 'Valid user UID is required.'),
  displayName: z.string().trim().max(100, 'Display name is too long.').optional(),
  receivePlatformUpdates: z.boolean().optional(),
  receiveBlogUpdates: z.boolean().optional(),
});

export const subscriberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address format.'),
  name: z.string().trim().max(100, 'Name is too long.').optional(),
  uid: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{1,128}$/)
    .optional(),
  receivePlatformUpdates: z.boolean().optional().default(true),
  receiveBlogUpdates: z.boolean().optional().default(true),
  siteUrl: z.string().trim().max(512).optional(),
});

export const unsubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .min(3, 'A valid email address is required.')
    .max(128, 'Email is too long.')
    .email('Please provide a valid email address.'),
});
