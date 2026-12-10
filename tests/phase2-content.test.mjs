import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { projects, profile, experience, competencies, atsResume } = await import(pathToFileURL(resolve('data/portfolio.ts')));
const base = 'http://127.0.0.1:3100';
const checks = [];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
async function page(path, expected) {
  const response = await fetch(base + path);
  const html = await response.text();
  assert.equal(response.status, 200, path);
  for (const text of expected) assert.ok(html.includes(escape(text)), `${path}: ${text}`);
  checks.push({ path, status: response.status, contentChecks: expected.length });
}
await page('/', ['JERIQON', profile.name, 'Creative by design.', 'Intelligent by nature.', ...projects.map(p => p.title), ...experience.map(e => e.title)]);
for (const project of projects) {
  await page(`/projects/${project.slug}`, [project.title, project.overview, project.approach, project.outcome, ...project.highlights]);
  const response = await fetch(base + project.image);
  assert.equal(response.status, 200, project.image);
  assert.match(response.headers.get('content-type'), /^image\//);
  checks.push({ path: project.image, status: response.status });
}
await page('/resume', [profile.name, profile.resumeHeadline, atsResume.summary, ...atsResume.experience.map(e => e.company), ...atsResume.education.map(e => e.school), 'Download PDF', 'Print / Save as PDF']);
const response = await fetch(base + profile.cvPdf);
assert.equal(response.status, 200);
assert.match(response.headers.get('content-type'), /application\/pdf/);
const pdf = Buffer.from(await response.arrayBuffer());
assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
assert.equal(sha256(pdf), sha256(await readFile(resolve('public' + profile.cvPdf))));
checks.push({ path: profile.cvPdf, status: response.status, bytes: pdf.length, sha256: sha256(pdf) });
await page('/portfolio', ['JERIQON', profile.name, ...projects.map(p => p.title)]);
for (const path of ['/projects/unknown-audit-slug', '/dashboard']) {
  const response = await fetch(base + path);
  assert.equal(response.status, 404, path);
  checks.push({ path, status: response.status, expected: 404 });
}
const sourceFiles = ['data/portfolio.ts', 'app/resume/page.tsx', 'app/projects/[slug]/page.tsx', 'components/build-intro/build-intro-timeline.ts', 'components/construction/construction-timeline.ts', 'public' + profile.cvPdf, ...projects.map(p => 'public' + p.image)];
const files = [];
const baseline = JSON.parse(await readFile(resolve('docs/phase2/content-baseline.json'), 'utf8'));
for (const path of sourceFiles) {
  const bytes = await readFile(resolve(path));
  files.push({ path, bytes: bytes.length, sha256: sha256(bytes) });
  if (!path.includes('build-intro-timeline') && path !== 'app/projects/[slug]/page.tsx') {
    assert.equal(sha256(bytes), baseline.files.find(file => file.path === path)?.sha256, `Preserved source/asset hash: ${path}`);
  }
}
const report = { at: new Date().toISOString(), base, projectSlugs: projects.map(p => p.slug), categories: Object.fromEntries([...new Set(projects.map(p => p.category))].map(c => [c, projects.filter(p => p.category === c).length])), experience: experience.length, competencies: competencies.length, resumeExperience: atsResume.experience.length, education: atsResume.education.length, checks, files };
await writeFile(resolve('output/jeriqon-v2-phase2/content-verification.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`PASS ${checks.length} local HTTP/content checks; ${projects.length} projects, resume, PDF, unchanged source/asset hashes and expected 404s. Verification saved.`);
