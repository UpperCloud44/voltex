-- Новые роли: обычный пользователь и модератор.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'USER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'MODERATOR';
