import type { NewTeamMember, TeamMember, User } from '../types/user';
import api from "./axios";

export async function getCustomers(): Promise<User[]> {
    const response = await api.get('/api/users/customers');
    return response.data.data;
}

export async function getTeam(): Promise<TeamMember[]> {
    const response = await api.get('/api/users/team');
    return response.data.data;
}

export async function createTeamMember(member: NewTeamMember): Promise<void> {
    await api.post('/api/users', member);
}
