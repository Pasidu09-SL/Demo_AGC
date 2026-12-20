export interface TeamMember {
  name: string;
  role: string;
  avatar?: string; // Optional path to custom avatar, fallback to gradient avatar will be rendered
  github?: string;
  linkedin?: string;
  email?: string;
  contributions: string[];
}

export const developmentTeam: TeamMember[] = [
  {name:"Demo Team", role:"Development", contributions:["Graduation Console"]},
];
