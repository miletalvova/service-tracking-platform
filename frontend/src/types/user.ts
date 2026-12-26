export interface User {
  id: number;
  FirstName: string;
  LastName: string;
  Email: string;
  Username: string;
}

export type TeamRole = 'Staff' | 'Technician';

export interface TeamMember extends User {
  Role: { name: TeamRole };
}

export interface NewTeamMember {
  firstname: string;
  lastname: string;
  email: string;
  username: string;
  password: string;
  role: TeamRole;
}

export interface Customer {
  id: number;
  FirstName: string;
  LastName: string;
}