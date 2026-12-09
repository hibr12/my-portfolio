import prisma from '../config/prisma.js';
import { seedDefaults } from './seedDefaults.js';
import { featuredProjects, projects, skillGroups, certificates } from '../../frontend/src/data/portfolioData.js';

try {
  await seedDefaults(prisma, {
    projects: [...featuredProjects.map((project) => ({ ...project, featured: true })), ...projects],
    skillGroups,
    certificates,
    settings: {
      hero: { name: 'Hibru Yitayew', title: 'Computer Science Student at Bahir Dar University', bio: 'I am a passionate Computer Science student focused on building modern web and mobile applications using React, Node.js, and databases.', avatar: '/assets/image/hib2.jpg', stats: ['Projects', 'Certificates', 'Passionate learner'] },
      seo: { title: 'Hibru Yitayew | Computer Science Student', description: 'Personal portfolio for a Computer Science student focused on full-stack web and mobile app development.', keywords: ['portfolio', 'web developer', 'react', 'node.js', 'full-stack'] },
      social: { github: 'https://github.com/hibr12', linkedin: '', twitter: '' },
      contact: { email: '12hibr13@gmail.com', phone: '+251 926 673 294' },
    },
  }, { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
  console.log('Portfolio defaults added. Existing data and passwords preserved.');
} catch (error) {
  console.error('Database setup failed:', error.code || error.name);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
