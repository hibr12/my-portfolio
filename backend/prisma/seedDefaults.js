import bcrypt from 'bcryptjs';

const normalizeRepository = (url) => url.replace(/\/$/, '').replace(/\.git$/i, '').toLowerCase();

// Run explicitly during initial setup. Never delete content or reset passwords.
export async function seedDefaults(prisma, data, credentials = {}) {
  const { email, password } = credentials;
  if (email && password) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (!existing) {
      if (password.length < 12) throw new Error('ADMIN_PASSWORD must contain at least 12 characters');
      await prisma.user.create({ data: {
        name: 'Hibru Yitayew', email, password: await bcrypt.hash(password, 12), role: 'admin',
      } });
    }
  } else if (await prisma.user.count() === 0) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before creating the first admin');
  }

  const savedProjects = await prisma.project.findMany();
  for (const [order, project] of data.projects.entries()) {
    const exists = savedProjects.some((saved) => project.github
      ? normalizeRepository(saved.github) === normalizeRepository(project.github)
      : saved.title === project.title);
    if (!exists) {
      const { title, description, technologies, github, demo, image, featured = false } = project;
      await prisma.project.create({ data: { title, description, technologies, github, demo, image, featured, order } });
    }
  }
  for (const [order, group] of data.skillGroups.entries()) {
    if (!await prisma.skillGroup.findFirst({ where: { title: group.title } })) {
      await prisma.skillGroup.create({ data: { title: group.title, skills: group.skills, order } });
    }
  }
  for (const [order, certificate] of data.certificates.entries()) {
    if (!await prisma.certificate.findFirst({ where: { title: certificate.title } })) {
      const { title, issuer, year, image } = certificate;
      await prisma.certificate.create({ data: { title, issuer, year, image, order } });
    }
  }
  for (const [key, value] of Object.entries(data.settings)) {
    await prisma.siteSetting.upsert({ where: { key }, create: { key, value }, update: {} });
  }
}
