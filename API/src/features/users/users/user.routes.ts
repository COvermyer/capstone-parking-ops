import { Router } from 'express';
import * as userController from './user.controller';
import { requireAuthentication } from '../../../middleware/request-auth.middleware';
import { requiredRoles } from '../../../middleware/authorization.middleware';
import * as notImplemented from '../../../types/not-implemented.controller';

/**
 * Defines a router and assigns the HTTP methods associated with the data concern
 */
const router = Router();

// CREATE - User
router.post(
    '/',
    userController.createUser
);

// READ - Search/list users (ADMIN and SYSADMIN only)
router.get(
    '/',
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    userController.getUsers
);

// READ - Current user
router.get(
    '/me',
    requireAuthentication,
    userController.getCurrentUser
);

// READ - Given user by ID (ADMIN and SYSADMIN only)
router.get(
    '/:user_id',
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    userController.getUserById
);

// UPDATE Current user-credentials
router.patch(
    '/me/credentials',
    requireAuthentication,
    notImplemented.notImplemented
);

// UPDATE - Given user-credentials by user ID
router.patch(
    '/:user_id/credentials',
    requireAuthentication,
    requiredRoles("ADMIN"),
    notImplemented.notImplemented
);

// UPDATE - User
router.patch(
    '/:user_id',
    userController.updateUser
);

// DELETE - User
router.delete(
    '/:user_id',
    userController.deleteUser
);

export default router;