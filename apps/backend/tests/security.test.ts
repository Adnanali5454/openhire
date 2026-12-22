// Needs an empty PostgreSQL database in DATABASE_URL with the schema applied (`npm run db:push`).
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

const uploadDir = mkdtempSync(path.join(tmpdir(), 'openhire-uploads-'));
Object.assign(process.env, {
  UPLOAD_DIR: uploadDir,
  NODE_ENV: 'staging', // no SMTP configured: mail is logged, not sent
  API_BASE_URL: 'http://localhost',
  CLIENT_BASE_URL: 'http://localhost',
  JWT_ACCESS_SECRET: 'test-access-secret-0123456789',
  JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789',
  ADMIN_EMAIL: 'first-admin@example.com',
  ADMIN_PASSWORD: 'a-long-test-only-password',
  SMTP_HOST: '',
  REDIS_URL: 'redis://127.0.0.1:1',
  ENABLE_EMAIL_VERIFICATION: 'false',
});

let server: Server;
let base = '';
let prisma: typeof import('../src/config/database').default;
let jwt: typeof import('../src/utils/jwt');

const run = Date.now().toString(36);
type Person = { id: string; token: string };
const people: Record<string, Person> = {};

async function person(name: string, role: 'JOB_SEEKER' | 'RECRUITER' | 'CAREER_COUNSELOR' | 'ADMIN'): Promise<Person> {
  const user = await prisma.user.create({
    data: { email: `${name}-${run}@example.com`, role, emailVerified: true, status: 'ACTIVE', profile: { create: { firstName: name, lastName: 'Test' } } },
  });
  return (people[name] = {
    id: user.id,
    token: jwt.generateAccessToken({ id: user.id, email: user.email, role, emailVerified: true } as any),
  });
}

const call = (url: string, who?: Person, init: RequestInit = {}) =>
  fetch(base + url, { ...init, headers: { ...(init.headers as any), ...(who ? { authorization: `Bearer ${who.token}` } : {}) } });
const json = (method: string, body: unknown): RequestInit => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

function fileForm(name: string, content: string) {
  const form = new FormData();
  form.append('file', new Blob([content]), name);
  return { method: 'POST', body: form };
}

before(async () => {
  prisma = (await import('../src/config/database')).default;
  jwt = await import('../src/utils/jwt');
  const app = (await import('../src/app')).default;
  server = createServer(app).listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  await person('candidate', 'JOB_SEEKER');
  await person('stranger', 'JOB_SEEKER');
  await person('recruiter', 'RECRUITER');
  await person('otherRecruiter', 'RECRUITER');
  await person('admin', 'ADMIN');
});

after(async () => {
  server.close();
  await prisma.$disconnect();
});

test('sign-up refuses privileged roles and accepts the public ones', async () => {
  const body = (role: string) => ({ email: `signup-${role.toLowerCase()}-${run}@example.com`, password: 'Passw0rdLong', firstName: 'Test', lastName: 'Person', role });
  for (const role of ['ADMIN', 'INTERVIEWER']) {
    const res = await call('/api/v1/auth/register', undefined, json('POST', body(role)));
    assert.equal(res.status, 422, role);
    assert.equal(await prisma.user.count({ where: { email: body(role).email } }), 0);
  }
  const ok = await call('/api/v1/auth/register', undefined, json('POST', body('JOB_SEEKER')));
  assert.equal(ok.status, 201, await ok.text());
});

test('a resume opens for its owner, the recruiter it was sent to and admins only', async () => {
  const created = await call('/api/v1/resume', people.candidate, fileForm('cv.pdf', 'private resume'));
  assert.equal(created.status, 201);
  const resume = (await created.json()).data;
  const url: string = resume.pdfUrl;
  assert.match(url, new RegExp(`^/uploads/resume/${people.candidate.id}_`));

  assert.equal((await call(url)).status, 401);
  assert.equal((await call(url, people.stranger)).status, 404);
  assert.equal((await call(url, people.recruiter)).status, 404);
  assert.equal(await (await call(url, people.candidate)).text(), 'private resume');
  assert.equal((await call(url, people.admin)).status, 200);

  const company = await prisma.company.create({ data: { name: 'Example', slug: `example-${run}` } as any });
  const job = await prisma.job.create({
    data: {
      title: 'Tester', slug: `tester-${run}`, description: 'x', requirements: 'x', responsibilities: 'x', jobType: 'FULL_TIME',
      locationType: 'REMOTE', experienceLevel: 'MID', companyId: company.id, postedById: people.recruiter.id,
    } as any,
  });
  const application = await prisma.application.create({
    data: { jobId: job.id, userId: people.candidate.id, resumeId: resume.id },
  });
  await prisma.offer.create({
    data: { applicationId: application.id, jobId: job.id, candidateId: people.candidate.id, title: 'Tester', salary: 1 },
  });
  assert.equal((await call(url, people.recruiter)).status, 200);
  assert.equal((await call(url.replace('/uploads/', '/api/v1/files/'), people.recruiter)).status, 200);
  assert.equal((await call(url, people.otherRecruiter)).status, 404);
});

test("nobody can claim another person's file by writing its address on their own resume", async () => {
  const victim = await prisma.resume.findFirstOrThrow({ where: { userId: people.candidate.id } });
  const body = { name: 'mine', pdfUrl: victim.pdfUrl, userId: people.candidate.id };
  const made = await call('/api/v1/resume', people.stranger, json('POST', body));
  const mine = (await made.json()).data;
  assert.equal(mine.pdfUrl, null);
  const updated = await call(`/api/v1/resume/${mine.id}`, people.stranger, json('PUT', { ...body, name: 'renamed' }));
  const after = (await updated.json()).data;
  assert.deepEqual([after.name, after.pdfUrl, after.userId], ['renamed', null, people.stranger.id]);
  assert.equal((await call(victim.pdfUrl!, people.stranger)).status, 404);
});

test('resumes stored under an old name still open for their first owner only', async () => {
  const name = `1700000000000-${run}.pdf`;
  writeFileSync(path.join(uploadDir, 'resume', name), 'old');
  const pdfUrl = `/uploads/resume/${name}`;
  await prisma.resume.create({ data: { userId: people.candidate.id, name: 'old', content: {}, pdfUrl } });
  await prisma.resume.create({ data: { userId: people.stranger.id, name: 'copy', content: {}, pdfUrl } });
  assert.equal((await call(pdfUrl, people.candidate)).status, 200);
  assert.equal((await call(pdfUrl, people.stranger)).status, 404);
});

test('profile pictures upload and stay public', async () => {
  const res = await call('/api/v1/upload/avatar', people.candidate, fileForm('me.png', 'picture'));
  const { url } = (await res.json()).data;
  assert.equal(await (await call(url)).text(), 'picture');
});

test('files can only be deleted by their owner, and never outside the upload folder', async () => {
  const res = await call('/api/v1/upload/document', people.candidate, fileForm('note.pdf', 'note'));
  const name = path.basename((await res.json()).data.url);
  const onDisk = path.join(uploadDir, 'documents', name);
  assert.ok(existsSync(onDisk));

  assert.equal((await call(`/api/v1/upload/documents/${name}`, people.stranger, { method: 'DELETE' })).status, 404);
  assert.ok(existsSync(onDisk));

  const outside = path.join(uploadDir, 'keep.txt');
  writeFileSync(outside, 'keep');
  for (const target of ['documents/..%2Fkeep.txt', '%2e%2e/keep.txt']) {
    await call(`/api/v1/upload/${target}`, people.admin, { method: 'DELETE' });
    assert.ok(existsSync(outside), target);
  }

  assert.equal((await call(`/api/v1/upload/documents/${name}`, people.candidate, { method: 'DELETE' })).status, 200);
  assert.ok(!existsSync(onDisk));
});

test('conversation sockets ignore people outside the conversation and cannot fake the sender', async () => {
  const { registerConversationHandlers } = await import('../src/sockets/conversation-handlers');
  const conversation = await prisma.conversation.create({
    data: { participants: { create: [{ userId: people.candidate.id }, { userId: people.recruiter.id }] } },
  });

  async function fire(userId: string, event: string, payload: unknown) {
    const handlers: Record<string, (p: unknown) => Promise<void>> = {};
    const joined: string[] = [];
    const sent: any[] = [];
    const target = { emit: (name: string, data: unknown) => sent.push([name, data]) };
    const io: any = { to: () => target };
    const socket: any = { on: (n: string, h: any) => (handlers[n] = h), join: (r: string) => joined.push(r), to: () => target };
    registerConversationHandlers(io, socket, userId);
    await handlers[event](payload);
    return { joined, sent };
  }

  const message = { conversationId: conversation.id, content: 'hi', senderId: people.recruiter.id };
  for (const [event, payload] of [['join_conversation', conversation.id], ['send_message', message], ['typing_start', conversation.id], ['typing_stop', conversation.id]] as const) {
    assert.deepEqual(await fire(people.stranger.id, event, payload), { joined: [], sent: [] }, event);
  }
  assert.deepEqual((await fire(people.candidate.id, 'join_conversation', conversation.id)).joined, [`conversation:${conversation.id}`]);
  const { sent } = await fire(people.candidate.id, 'send_message', message);
  assert.equal(sent[0][1].senderId, people.candidate.id);
  assert.deepEqual((await fire(people.candidate.id, 'send_message', null)).sent, []);
});

test('the first admin comes from settings, once, and never with a published password', async () => {
  const { adminPasswordProblem, ensureAdmin } = await import('../src/utils/ensure-admin');
  assert.ok(adminPasswordProblem('Password123!'));
  assert.ok(adminPasswordProblem('ChooseAStrongPasswordHere123!'));
  assert.ok(adminPasswordProblem('short'));

  assert.equal(await ensureAdmin(), null); // an admin already exists
  await prisma.user.deleteMany({ where: { role: 'ADMIN' } });
  const admin = await ensureAdmin();
  assert.equal(admin?.email, 'first-admin@example.com');
  assert.equal(await ensureAdmin(), null);
  const login = await call('/api/v1/auth/login', undefined, json('POST', { email: admin!.email, password: 'a-long-test-only-password' }));
  assert.equal(login.status, 200);
});

test('demo accounts are refused in production', async () => {
  const { default: seed } = await import('../src/utils/seed');
  process.env.NODE_ENV = 'production';
  await assert.rejects(seed(), /Refusing to create demo accounts/);
  process.env.NODE_ENV = 'staging';
});

test('text from visitors is escaped in email', async () => {
  const { escapeHtml } = await import('../src/utils/escape-html');
  assert.equal(escapeHtml('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
});

test('no answer contains password hashes or tokens, even when a whole user is loaded', async () => {
  const { hideSecrets } = await import('../src/utils/hide-secrets');
  const user = { id: '1', passwordHash: 'x', twoFactorSecret: 'x', googleRefreshToken: 'x', linkedinAccessToken: 'x' };
  assert.equal(JSON.stringify({ data: [{ user }] }, hideSecrets), '{"data":[{"user":{"id":"1"}}]}');

  for (const path of ['/api/v1/profile', '/api/v1/applications']) {
    const res = await call(path, people.recruiter);
    const body = await res.text();
    assert.equal(res.status, 200, path);
    assert.ok(!/passwordHash|twoFactorSecret/.test(body), path);
  }
});

test('offers are listed for the candidate, the recruiter and admins, not for every other role', async () => {
  await person('counselor', 'CAREER_COUNSELOR');
  const titles = async (who: Person) => (await (await call('/api/v1/offers', who)).json()).offers.length;
  assert.equal(await titles(people.counselor), 0);
  assert.equal(await titles(people.stranger), 0);
  assert.equal(await titles(people.candidate), 1);
  assert.equal(await titles(people.recruiter), 1);
});

test('the AI match gets the profile only, never the account row', async () => {
  const { aiService } = await import('../src/services/ai.service');
  const job = await prisma.job.findFirstOrThrow({ where: { postedById: people.recruiter.id } });
  const original = aiService.calculateJobMatch;
  let sent: any;
  aiService.calculateJobMatch = async (profile: any) => ((sent = profile), { score: 1, breakdown: {}, explanation: '' });
  try {
    await call('/api/v1/ai/job-match', people.candidate, json('POST', { jobId: job.id }));
  } finally {
    aiService.calculateJobMatch = original;
  }
  assert.deepEqual(Object.keys(sent).sort(), ['profile', 'skills', 'workExperiences']);
});
