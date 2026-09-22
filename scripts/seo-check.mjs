import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const sitemapPath = path.join(publicDir, 'sitemap.xml');
const robotsPath = path.join(publicDir, 'robots.txt');

const requiredPublicRoutes = [
  '/',
  '/about',
  '/admissions',
  '/enroll',
  '/events',
  '/blog',
  '/board-members',
  '/testimonials',
  '/privacy',
];

const privateRoutes = [
  '/system',
  '/admin',
  '/login',
  '/library',
  '/applicant-portal',
  '/student-portal',
];

const requiredFiles = [sitemapPath, robotsPath];
const missingFiles = requiredFiles.filter((file) => !fs.existsSync(file));

if (missingFiles.length) {
  console.error(`Missing required SEO files: ${missingFiles.join(', ')}`);
  process.exit(1);
}

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
const robots = fs.readFileSync(robotsPath, 'utf8');

const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const publicUrls = sitemapUrls.filter((url) => !privateRoutes.some((route) => url.includes(route)));
const missingPublicRoutes = requiredPublicRoutes.filter((route) => !sitemapUrls.some((url) => url.endsWith(route)));
const privateUrlsFound = sitemapUrls.filter((url) => privateRoutes.some((route) => url.includes(route)));

if (!robots.includes('Sitemap: https://nyagatare-secondary-school.vercel.app/sitemap.xml')) {
  console.error('robots.txt missing sitemap reference');
  process.exit(1);
}

if (privateUrlsFound.length > 0) {
  console.error(`Private routes present in sitemap: ${privateUrlsFound.join(', ')}`);
  process.exit(1);
}

if (missingPublicRoutes.length > 0) {
  console.error(`Missing public routes in sitemap: ${missingPublicRoutes.join(', ')}`);
  process.exit(1);
}

if (publicUrls.length === 0) {
  console.error('No public urls found in sitemap');
  process.exit(1);
}

console.log('SEO check passed');
console.log(`Public sitemap URLs: ${publicUrls.length}`);
console.log('Canonical public routes included:', publicUrls.join(', '));
