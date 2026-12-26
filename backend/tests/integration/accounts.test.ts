import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import app from '../../src/app';
import db from '../../src/models/index';

const suffix = Date.now();
const createdEmails: string[] = [];

function tokenFor(role: string) {
    return jwt.sign({ id: 0, email: 'test@example.com', role }, process.env.JWT_SECRET!);
}

function person(name: string, role?: unknown) {
    const email = `${name}.${suffix}@example.com`;
    createdEmails.push(email);
    return {
        firstname: 'Test',
        lastname: 'User',
        email,
        username: `${name}${suffix}`,
        password: 'long-enough-password',
        role,
    };
}

async function roleOf(email: string) {
    const user = await db.User.findOne({
        where: { Email: email },
        include: [{ model: db.Role, as: 'Role' }],
    });
    return user?.Role?.name;
}

describe('Account creation', () => {
    // Roles are seeded in the background when the app starts.
    beforeAll(async () => {
        while (!(await db.Role.findOne({ where: { name: 'Admin' } }))) {
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
    });

    afterAll(async () => {
        await db.User.destroy({ where: { Email: createdEmails } });
        await db.sequelize.close();
    });

    test('public sign-up creates a Customer even when another role is sent', async () => {
        const staffRole = await db.Role.findOne({ where: { name: 'Staff' } });
        const body = person('signup', staffRole!.id);
        await request(app).post('/api/auth/register').send(body);
        expect(await roleOf(body.email)).toBe('Customer');
    });

    test.each(['Staff', 'Technician'])('an admin can create a %s account', async (role) => {
        const body = person(role.toLowerCase(), role);
        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${tokenFor('Admin')}`)
            .send(body);
        expect(response.status).toBe(201);
        expect(await roleOf(body.email)).toBe(role);
    });

    test('an admin cannot create another admin', async () => {
        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${tokenFor('Admin')}`)
            .send(person('admin', 'Admin'));
        expect(response.status).toBe(400);
    });

    test.each(['Customer', 'Staff', 'Technician'])('%s cannot create accounts', async (role) => {
        const response = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${tokenFor(role)}`)
            .send(person(`by${role}`, 'Staff'));
        expect(response.status).toBe(403);
    });

    test('a visitor without a token cannot create accounts', async () => {
        const response = await request(app).post('/api/users').send(person('visitor', 'Staff'));
        expect(response.status).toBe(401);
    });
});
