import bcrypt from 'bcrypt';
import { Role } from '../models/role.js';
import { User } from '../models/user.js';

// Creates the first admin from environment variables. Does nothing once an admin exists.
export async function seedAdmin() {
    const email = process.env.FIRST_ADMIN_EMAIL;
    const password = process.env.FIRST_ADMIN_PASSWORD;
    if (!email || !password) return;

    const role = await Role.findOne({ where: { name: 'Admin' } });
    if (!role || (await User.count({ where: { RoleId: role.id } })) > 0) return;

    if (password.length < 12) {
        console.error('First admin not created: FIRST_ADMIN_PASSWORD needs at least 12 characters');
        return;
    }

    await User.create({
        FirstName: 'Platform',
        LastName: 'Admin',
        Email: email,
        Username: 'admin',
        EncryptedPassword: await bcrypt.hash(password, 10),
        RoleId: role.id,
    });
    console.log('First admin account created');
}
