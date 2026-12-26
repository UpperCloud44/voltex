import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { imageUpload } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { adminRequestController } from '../controllers/adminRequestController.js';
import { adminDashboardController } from '../controllers/adminDashboardController.js';
import { adminServiceController, adminProjectController, adminReviewController } from '../controllers/adminContentController.js';
import { adminUserController } from '../controllers/adminUserController.js';
import {
  idParams,
  requestsQuerySchema,
  requestStatusSchema,
  serviceCreateSchema,
  serviceUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  reviewCreateSchema,
  reviewUpdateSchema,
  staffCreateSchema,
  roleUpdateSchema,
  usersQuerySchema,
} from '../validators/adminSchemas.js';

// Права по ролям (проверяются на сервере):
//   MODERATOR — заявки (просмотр, статус), отзывы (модерация), статистика;
//   ADMIN     — всё, включая услуги, проекты, загрузку изображений, удаление заявок и пользователей.
export const adminRouter = Router();
const STAFF = requireRole('ADMIN', 'MODERATOR');
const ADMIN = requireRole('ADMIN');
adminRouter.use(authenticate, STAFF);

const h = asyncHandler;
const byId = validate(idParams, 'params');

adminRouter.get('/stats', h(adminDashboardController.stats));
adminRouter.post('/uploads', ADMIN, imageUpload, h(adminDashboardController.upload));

// Service requests
adminRouter.get('/requests', validate(requestsQuerySchema, 'query'), h(adminRequestController.list));
adminRouter.get('/requests/:id', byId, h(adminRequestController.get));
adminRouter.patch('/requests/:id/status', byId, validate(requestStatusSchema), h(adminRequestController.updateStatus));
adminRouter.delete('/requests/:id', ADMIN, byId, h(adminRequestController.remove));

// Catalogue CRUD (administrator only)
adminRouter.get('/services', ADMIN, h(adminServiceController.list));
adminRouter.post('/services', ADMIN, validate(serviceCreateSchema), h(adminServiceController.create));
adminRouter.put('/services/:id', ADMIN, byId, validate(serviceUpdateSchema), h(adminServiceController.update));
adminRouter.delete('/services/:id', ADMIN, byId, h(adminServiceController.remove));

adminRouter.get('/projects', ADMIN, h(adminProjectController.list));
adminRouter.post('/projects', ADMIN, validate(projectCreateSchema), h(adminProjectController.create));
adminRouter.put('/projects/:id', ADMIN, byId, validate(projectUpdateSchema), h(adminProjectController.update));
adminRouter.delete('/projects/:id', ADMIN, byId, h(adminProjectController.remove));

// Reviews: moderators can publish, edit and delete them too
adminRouter.get('/reviews', h(adminReviewController.list));
adminRouter.post('/reviews', validate(reviewCreateSchema), h(adminReviewController.create));
adminRouter.put('/reviews/:id', byId, validate(reviewUpdateSchema), h(adminReviewController.update));
adminRouter.delete('/reviews/:id', byId, h(adminReviewController.remove));

// Users and roles (administrator only)
adminRouter.get('/users', ADMIN, validate(usersQuerySchema, 'query'), h(adminUserController.list));
adminRouter.post('/users', ADMIN, validate(staffCreateSchema), h(adminUserController.createStaff));
adminRouter.patch('/users/:id/role', ADMIN, byId, validate(roleUpdateSchema), h(adminUserController.changeRole));
