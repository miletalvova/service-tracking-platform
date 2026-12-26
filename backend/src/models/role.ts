import { Sequelize, DataTypes, Model } from 'sequelize';
import type { InferAttributes, InferCreationAttributes } from 'sequelize';
import type { User } from './user.js';

export type RoleName = 'Customer' | 'Staff' | 'Technician' | 'Admin';

export class Role extends Model<
    InferAttributes<Role>,
    InferCreationAttributes<Role, { omit: 'id' }>
> {
    declare id: number;
    declare name: RoleName;
    declare Users?: User[];

    static associate(models: { User: typeof User }) {
        Role.hasMany(models.User, {
            foreignKey: 'RoleId',
            as: 'Users',
        });
    }
}

export function initRoleModel(sequelize: Sequelize) {
    Role.init(
        {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                autoIncrement: true,
                primaryKey: true,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
        },
        {
            sequelize,
            timestamps: false,
        }
    );
}
