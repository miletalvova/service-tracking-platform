import { Router } from 'express';
const router = Router();
import type { Request, Response, NextFunction } from 'express';
import UserService from '../services/userService.js';
import bcrypt from 'bcrypt';
import createError from 'http-errors';
import { isAuth, isAdmin } from '../middleware/auth.js';

router.get('/customers', isAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
        const customers = await UserService.getCustomers();
        res.status(200).json({ status: 'success', statusCode: 200, data: customers });
    } catch (err) {
        return next(err);
    }
});

router.get('/team', isAuth, isAdmin, async (_req: Request, res: Response, next: NextFunction) => {
    // #swagger.tags = ['Users']
    // #swagger.summary = 'Lists staff and technician accounts (Admin only)'
    /* #swagger.security = [{ "JWT": [] }] */
    try {
        const team = await UserService.getTeam();
        res.status(200).json({ status: 'success', statusCode: 200, data: team });
    } catch (err) {
        return next(err);
    }
});

router.post('/', isAuth, isAdmin, async (req: Request, res: Response, next: NextFunction) => {
    // #swagger.tags = ['Users']
    // #swagger.summary = 'Creates a staff or technician account (Admin only)'
    /* #swagger.security = [{ "JWT": [] }] */
    /* #swagger.requestBody = {
        required: true,
        content: {
            "application/json": {
                schema: { $ref: '#/components/schemas/TeamMemberInput' }
            }
        }
    } */
    try {
        const { firstname, lastname, email, username, password, role } = req.body ?? {};
        const fields = [firstname, lastname, email, username, password];
        if (fields.some((value) => typeof value !== 'string' || !value.trim())) {
            throw createError(
                400,
                'First name, last name, email, username and password are required'
            );
        }
        if (password.length < 8) {
            throw createError(400, 'Password must contain at least 8 characters');
        }
        if (role !== 'Staff' && role !== 'Technician') {
            throw createError(400, 'Role must be Staff or Technician');
        }
        if ((await UserService.getOne(email)) || (await UserService.usernameTaken(username))) {
            throw createError(409, 'Email or username is already in use');
        }

        const user = await UserService.create(
            {
                FirstName: firstname,
                LastName: lastname,
                Email: email,
                Username: username,
                EncryptedPassword: await bcrypt.hash(password, 10),
            },
            role
        );
        res.status(201).json({
            status: 'success',
            statusCode: 201,
            message: `${role} account created`,
            data: { id: user.id, email: user.Email, username: user.Username, role },
        });
    } catch (err) {
        return next(err);
    }
});

export default router;
