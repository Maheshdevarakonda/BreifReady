import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import {
  verifyRequirementEvidence,
  verifyAmbiguityLocation,
} from '../src/services/ai/evidenceValidator.js';
import {
  calculateReadinessMetrics,
  deriveWorkflowStatus,
} from '../src/services/ai/completenessEngine.js';
import { ExtractionResultSchema } from '../src/services/ai/schemas.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/briefready_test';

describe('BriefReady Deterministic AI Validators & Readiness Math', () => {
  const sampleText =
    'Build a modern e-commerce website for a clothing brand. Customers should be able to browse products, add items to their cart and place orders.';

  it('verifies exact quotes and computes character offsets', () => {
    const res = verifyRequirementEvidence(sampleText, {
      status: 'confirmed',
      evidence: [{ quote: 'browse products, add items to their cart' }],
    });
    assert.equal(res.hasVerifiedEvidence, true);
    assert.equal(res.sourceEvidence.length, 1);
    assert.equal(res.sourceEvidence[0].verified, true);
    assert.equal(
      sampleText.slice(
        res.sourceEvidence[0].startIndex,
        res.sourceEvidence[0].endIndex
      ),
      'browse products, add items to their cart'
    );
  });

  it('flags fabricated quotes as unverified and strips evidence on missing items', () => {
    const unverifiedRes = verifyRequirementEvidence(sampleText, {
      status: 'confirmed',
      evidence: [{ quote: 'integrate Stripe and Razorpay' }],
    });
    assert.equal(unverifiedRes.hasVerifiedEvidence, false);
    assert.equal(unverifiedRes.sourceEvidence[0].verified, false);

    const missingRes = verifyRequirementEvidence(sampleText, {
      status: 'missing',
      evidence: [{ quote: 'should be stripped' }],
    });
    assert.equal(missingRes.sourceEvidence.length, 0);
  });

  it('locates ambiguous phrases verbatim in original text', () => {
    const amb = verifyAmbiguityLocation(sampleText, { phrase: 'modern' });
    assert.equal(amb.verifiedInSource, true);
    assert.equal(amb.startIndex, 8);
    assert.equal(amb.endIndex, 14);
  });

  it('calculates weighted readiness score transparently and blocks build-ready on critical items', () => {
    const reqs = [
      { status: 'confirmed', priority: 'high' }, // 3 * 1 = 3
      { status: 'unclear', priority: 'medium' }, // 2 * 0.5 = 1
      { status: 'missing', priority: 'critical' }, // 4 * 0 = 0
    ];
    // Earned = 4, Total weight = 9 => Math.round(4/9 * 100) = 44
    const metrics = calculateReadinessMetrics(reqs, [
      { answerStatus: 'pending' },
    ]);
    assert.equal(metrics.readinessScore, 44);
    assert.equal(metrics.criticalUnresolvedCount, 1);
    assert.equal(metrics.isReadyForBuild, false);
    assert.equal(deriveWorkflowStatus(metrics), 'needs_clarification');
  });

  it('rejects malformed AI extraction payloads via Zod schema', () => {
    const invalid = ExtractionResultSchema.safeParse({
      requirements: [{ title: 'X', status: 'invented_status' }],
    });
    assert.equal(invalid.success, false);
  });
});

describe('BriefReady REST API Integration (Auth, Isolation, Persistence, Spec)', () => {
  let server;
  let baseUrl;
  let userAToken;
  let userBToken;
  let projectAId;

  async function request(path, { method = 'GET', token, body } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  before(async () => {
    await connectDatabase(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}/api`;
  });

  after(async () => {
    await mongoose.connection.dropDatabase().catch(() => {});
    await mongoose.disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('registers, logs in, rejects bad passwords, and blocks unauthenticated routes', async () => {
    const unauth = await request('/projects');
    assert.equal(unauth.status, 401);

    const signupA = await request('/auth/signup', {
      method: 'POST',
      body: {
        name: 'User Alpha',
        email: 'alpha@briefready.test',
        password: 'StrongPassword123!',
      },
    });
    assert.equal(signupA.status, 201);
    assert.ok(signupA.data.token);
    userAToken = signupA.data.token;

    const badLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'alpha@briefready.test', password: 'WrongPassword' },
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request('/auth/login', {
      method: 'POST',
      body: {
        email: 'alpha@briefready.test',
        password: 'StrongPassword123!',
      },
    });
    assert.equal(goodLogin.status, 200);

    const signupB = await request('/auth/signup', {
      method: 'POST',
      body: {
        name: 'User Beta',
        email: 'beta@briefready.test',
        password: 'StrongPassword123!',
      },
    });
    assert.equal(signupB.status, 201);
    userBToken = signupB.data.token;
  });

  it('creates project preserving exact client text and enforces strict per-user access control', async () => {
    const rawRequest =
      '  Build a modern e-commerce website for a clothing brand.  ';
    const created = await request('/projects', {
      method: 'POST',
      token: userAToken,
      body: {
        projectName: 'Atelier Thread Test',
        projectCategory: 'E-commerce Website',
        originalClientRequest: rawRequest,
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.project.originalClientRequest, rawRequest);
    projectAId = created.data.project._id;

    // User B must not be able to view or delete User A's project
    const crossRead = await request(`/projects/${projectAId}`, {
      token: userBToken,
    });
    assert.equal(crossRead.status, 404);

    const crossDelete = await request(`/projects/${projectAId}`, {
      method: 'DELETE',
      token: userBToken,
    });
    assert.equal(crossDelete.status, 404);
  });

  it('returns honest 503 AI_NOT_CONFIGURED when LLM_API_KEY is absent and preserves project', async () => {
    const res = await request(`/projects/${projectAId}/analyze`, {
      method: 'POST',
      token: userAToken,
    });
    assert.equal(res.status, 503);
    assert.equal(res.data.code, 'AI_NOT_CONFIGURED');

    const checkProject = await request(`/projects/${projectAId}`, {
      token: userAToken,
    });
    assert.equal(checkProject.status, 200);
  });

  it('supports manual requirement CRUD, clarification questions, spec compilation, deliverables, and sharing', async () => {
    const addReq = await request(`/projects/${projectAId}/requirements`, {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'Product Browsing & Cart',
        description: 'Customers browse clothing items and add to cart.',
        category: 'functional',
        status: 'confirmed',
        priority: 'high',
      },
    });
    assert.equal(addReq.status, 201);
    assert.equal(addReq.data.requirement.requirementId, 'REQ-001');
    assert.equal(addReq.data.metrics.readinessScore, 100);

    const addMissing = await request(`/projects/${projectAId}/requirements`, {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'Payment Provider',
        description: 'Payment gateway unspecified.',
        category: 'technical',
        status: 'missing',
        priority: 'critical',
      },
    });
    assert.equal(addMissing.status, 201);
    assert.equal(addMissing.data.metrics.criticalUnresolvedCount, 1);

    const addQ = await request(`/projects/${projectAId}/questions`, {
      method: 'POST',
      token: userAToken,
      body: {
        requirementId: 'REQ-002',
        questionText: 'Which payment provider should be integrated?',
        priority: 'critical',
      },
    });
    assert.equal(addQ.status, 201);
    assert.equal(addQ.data.question.questionId, 'Q-001');

    const genSpec = await request(
      `/projects/${projectAId}/specification/generate`,
      {
        method: 'POST',
        token: userAToken,
      }
    );
    assert.equal(genSpec.status, 200);
    assert.equal(genSpec.data.specification.confirmedScope.length, 1);
    assert.equal(genSpec.data.specification.unresolvedDecisions.length, 1);

    const shareRes = await request(
      `/projects/${projectAId}/specification/share`,
      {
        method: 'POST',
        token: userAToken,
        body: { enable: true },
      }
    );
    assert.equal(shareRes.status, 200);
    assert.equal(shareRes.data.isShared, true);
    assert.ok(shareRes.data.shareToken);

    const publicSpec = await request(`/shared/${shareRes.data.shareToken}`);
    assert.equal(publicSpec.status, 200);
    assert.equal(
      publicSpec.data.specification.projectOverview.projectName,
      'Atelier Thread Test'
    );
  });

  it('serves templates and clearly labelled sample demo endpoints', async () => {
    const tpls = await request('/templates');
    assert.equal(tpls.status, 200);
    assert.equal(tpls.data.templates.length, 5);

    const demo = await request('/system/demo/sample');
    assert.equal(demo.status, 200);
    assert.equal(demo.data.isSampleData, true);
  });
});
