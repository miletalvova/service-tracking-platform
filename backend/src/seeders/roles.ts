import { Role, type RoleName } from '../models/role.js';

export async function seedRoles() {
    const roles: RoleName[] = ['Customer', 'Staff', 'Technician', 'Admin'];
    for (const roleName of roles) {
        await Role.findOrCreate({
            where: { name: roleName },
        });
    }
}
