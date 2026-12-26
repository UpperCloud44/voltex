import { Router } from 'express';
import { contentController } from '../controllers/contentController.js';
import { articleController } from '../controllers/articleController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const contentRouter = Router();

contentRouter.get('/services', asyncHandler(contentController.listServices));
contentRouter.get('/projects', asyncHandler(contentController.listProjects));
contentRouter.get('/projects/:slug', asyncHandler(contentController.getProject));
contentRouter.get('/reviews', asyncHandler(contentController.listReviews));
contentRouter.get('/articles', asyncHandler(articleController.listArticles));
contentRouter.get('/articles/:slug', asyncHandler(articleController.getArticle));
