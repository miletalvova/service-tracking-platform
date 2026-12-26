import db from '../models/index.js';
import createError from 'http-errors';
import type { NewUser } from '../types/user.types.js';
import type { RoleName } from '../models/role.js';
import type { Models } from '../types/model.types.js';

class UserService {
    constructor(private readonly db: Models) {}

    async getCustomers() {
        return this.db.User.findAll({
            include: [
                {
                    model: this.db.Role,
                    as: 'Role',
                    where: { name: 'Customer' },
                },
            ],
            attributes: ['id', 'FirstName', 'LastName'],
        });
    }

    async getOne(email: string) {
        return this.db.User.findOne({
            where: { Email: email },
            include: [{ model: this.db.Role, as: 'Role' }],
        });
    }

    async getTeam() {
        return this.db.User.findAll({
            include: [
                {
                    model: this.db.Role,
                    as: 'Role',
                    where: { name: ['Staff', 'Technician'] },
                    attributes: ['name'],
                },
            ],
            attributes: ['id', 'FirstName', 'LastName', 'Email', 'Username'],
            order: [['id', 'DESC']],
        });
    }

    async usernameTaken(username: string) {
        return (await this.db.User.count({ where: { Username: username } })) > 0;
    }

    async create(data: NewUser, roleName: RoleName) {
        const transaction = await this.db.sequelize.transaction();
        try {
            const role = await this.db.Role.findOne({ where: { name: roleName }, transaction });
            if (!role) {
                throw createError(500, `Role ${roleName} does not exist`);
            }
            const user = await this.db.User.create({ ...data, RoleId: role.id }, { transaction });

            if (roleName === 'Technician') {
                await this.db.TechnicianProfile.create(
                    {
                        userId: user.id,
                        skills: '',
                        isAvailable: true,
                        currentLocationId: null,
                        maxActiveJobs: 3,
                    },
                    { transaction }
                );
            }
            await transaction.commit();
            return user;
        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    }
}

export default new UserService(db);
