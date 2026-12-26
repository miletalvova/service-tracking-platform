export interface UserAttributes {
    id: number;
    FirstName: string;
    LastName: string;
    Email: string;
    Username: string;
    EncryptedPassword: string;
    RoleId: number;
}
export type UserCreationAttributes = Omit<UserAttributes, 'id'>;

export type NewUser = Omit<UserCreationAttributes, 'RoleId'>;
