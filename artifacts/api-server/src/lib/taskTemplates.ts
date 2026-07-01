export interface TaskTemplate {
  title: string;
  description: string;
  category: string;
  orderIndex: number;
}

const commonTasks: TaskTemplate[] = [
  { title: "Complete HR paperwork and employment forms", description: "Sign your offer letter, tax forms (W-4), and direct deposit setup.", category: "HR & Admin", orderIndex: 1 },
  { title: "Set up company email and account credentials", description: "Activate your company email and set up multi-factor authentication.", category: "IT Setup", orderIndex: 2 },
  { title: "Review company handbook and policies", description: "Read the employee handbook including code of conduct, leave policies, and benefits.", category: "HR & Admin", orderIndex: 3 },
  { title: "Complete mandatory compliance training", description: "Finish required online courses: Anti-harassment, Data Privacy, and Security Awareness.", category: "Compliance", orderIndex: 4 },
  { title: "Meet your manager and team members", description: "Attend introductory 1:1 and team meetings to get acquainted.", category: "Culture & People", orderIndex: 5 },
  { title: "Set up workstation and required software", description: "Configure your laptop, install required tools, and request software access.", category: "IT Setup", orderIndex: 6 },
  { title: "Review org chart and understand team structure", description: "Familiarise yourself with the company hierarchy and key stakeholders.", category: "Culture & People", orderIndex: 7 },
  { title: "Complete benefits enrollment", description: "Select health, dental, vision insurance and any other applicable benefits.", category: "HR & Admin", orderIndex: 8 },
];

const softwareDeveloperTasks: TaskTemplate[] = [
  { title: "Set up development environment", description: "Clone the main repositories, install dependencies, and run local builds.", category: "Technical Setup", orderIndex: 9 },
  { title: "Complete codebase orientation", description: "Review architecture docs, coding standards, and contribution guidelines.", category: "Technical Setup", orderIndex: 10 },
  { title: "Set up version control access (Git/GitHub/GitLab)", description: "Get access to repositories and learn the branching and PR workflow.", category: "Technical Setup", orderIndex: 11 },
  { title: "Attend technical onboarding sessions", description: "Join sessions on the tech stack, CI/CD pipeline, and deployment processes.", category: "Learning", orderIndex: 12 },
  { title: "Complete first small task or bug fix", description: "Pick up a starter ticket to get familiar with the development workflow.", category: "Learning", orderIndex: 13 },
];

const cybersecurityTasks: TaskTemplate[] = [
  { title: "Complete security clearance documentation", description: "Submit required documentation for background checks and security clearance.", category: "Security", orderIndex: 9 },
  { title: "Review security policies and incident response plan", description: "Understand the company's cybersecurity framework and your role in incident response.", category: "Security", orderIndex: 10 },
  { title: "Set up security tools and monitoring access", description: "Configure SIEM, EDR, and other security platforms.", category: "Technical Setup", orderIndex: 11 },
  { title: "Complete cybersecurity certification review", description: "Ensure your certifications are on file and schedule any required renewals.", category: "Compliance", orderIndex: 12 },
  { title: "Attend threat landscape briefing", description: "Get briefed on current threat landscape and company-specific risks.", category: "Learning", orderIndex: 13 },
];

const hrTasks: TaskTemplate[] = [
  { title: "Review HRIS system and employee data access", description: "Get oriented in the HR Information System and understand data privacy protocols.", category: "HR Tools", orderIndex: 9 },
  { title: "Complete recruitment tools training", description: "Learn the ATS (Applicant Tracking System) and sourcing platforms used.", category: "Learning", orderIndex: 10 },
  { title: "Review talent acquisition processes and workflows", description: "Understand the end-to-end hiring process from job posting to offer.", category: "Learning", orderIndex: 11 },
  { title: "Meet key hiring managers across departments", description: "Schedule introduction calls with department heads to understand their hiring needs.", category: "Culture & People", orderIndex: 12 },
];

export function getTasksForJobRole(jobRole?: string | null): TaskTemplate[] {
  const role = (jobRole || "").toLowerCase();
  let roleTasks: TaskTemplate[] = [];

  if (role.includes("software") || role.includes("developer") || role.includes("engineer") || role.includes("dev")) {
    roleTasks = softwareDeveloperTasks;
  } else if (role.includes("cyber") || role.includes("security") || role.includes("infosec")) {
    roleTasks = cybersecurityTasks;
  } else if (role.includes("hr") || role.includes("talent") || role.includes("recruiter") || role.includes("recruitment")) {
    roleTasks = hrTasks;
  }

  return [...commonTasks, ...roleTasks];
}
