(function () {
  const STORAGE_PREFIX = "docuinsight_ai";
  const KEYS = {
    version: `${STORAGE_PREFIX}:version`,
    users: `${STORAGE_PREFIX}:users`,
    session: `${STORAGE_PREFIX}:session`,
    documents: `${STORAGE_PREFIX}:documents`,
    reports: `${STORAGE_PREFIX}:reports`,
    emailLogs: `${STORAGE_PREFIX}:email_logs`,
    preferences: `${STORAGE_PREFIX}:preferences`,
  };

  const DB_VERSION = "1.0.0";
  const DEMO_USER_ID = "user_demo_portfolio";

  function now(offsetMs = 0) {
    return new Date(Date.now() + offsetMs).toISOString();
  }

  function uid(prefix) {
    if (window.crypto && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID()}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }

  function simpleHash(value) {
    const text = String(value || "");
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return `static_${(hash >>> 0).toString(16)}`;
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      console.warn("Local storage read failed", error);
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function delay(ms = 140) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function seedData() {
    const users = [
      {
        id: DEMO_USER_ID,
        name: "Avery Patel",
        email: "demo@docuinsight.ai",
        passwordHash: simpleHash("demo1234"),
        role: "Operations Lead",
        company: "Northstar Automation Group",
        createdAt: now(-1000 * 60 * 60 * 24 * 45),
        updatedAt: now(-1000 * 60 * 60 * 24 * 2),
      },
    ];

    const documents = [
      {
        id: "doc_q4_financial_review",
        userId: DEMO_USER_ID,
        fileName: "Q4-financial-review.pdf",
        fileUrl: "local-browser://Q4-financial-review.pdf",
        fileSize: 2480000,
        pageCount: 18,
        status: "completed",
        progressStage: "Report ready",
        errorMessage: "",
        createdAt: now(-1000 * 60 * 60 * 24 * 3),
        updatedAt: now(-1000 * 60 * 60 * 24 * 3 + 1000 * 60 * 9),
      },
      {
        id: "doc_vendor_contract_2026",
        userId: DEMO_USER_ID,
        fileName: "vendor-contract-2026.pdf",
        fileUrl: "local-browser://vendor-contract-2026.pdf",
        fileSize: 1160000,
        pageCount: 9,
        status: "completed",
        progressStage: "Report ready",
        errorMessage: "",
        createdAt: now(-1000 * 60 * 60 * 24 * 5),
        updatedAt: now(-1000 * 60 * 60 * 24 * 5 + 1000 * 60 * 7),
      },
      {
        id: "doc_patient_summary_report",
        userId: DEMO_USER_ID,
        fileName: "patient-summary-report.pdf",
        fileUrl: "local-browser://patient-summary-report.pdf",
        fileSize: 920000,
        pageCount: 4,
        status: "completed",
        progressStage: "Report ready",
        errorMessage: "",
        createdAt: now(-1000 * 60 * 60 * 24 * 7),
        updatedAt: now(-1000 * 60 * 60 * 24 * 7 + 1000 * 60 * 5),
      },
      {
        id: "doc_client_meeting_notes",
        userId: DEMO_USER_ID,
        fileName: "client-meeting-notes.pdf",
        fileUrl: "local-browser://client-meeting-notes.pdf",
        fileSize: 540000,
        pageCount: 3,
        status: "processing",
        progressStage: "AI is analyzing your document",
        errorMessage: "",
        createdAt: now(-1000 * 60 * 28),
        updatedAt: now(-1000 * 60 * 4),
      },
      {
        id: "doc_scanned_invoice_archive",
        userId: DEMO_USER_ID,
        fileName: "scanned-invoice-archive.pdf",
        fileUrl: "local-browser://scanned-invoice-archive.pdf",
        fileSize: 3100000,
        pageCount: 14,
        status: "failed",
        progressStage: "Extraction failed",
        errorMessage: "This PDF does not contain readable text. OCR support can be added in the next version.",
        createdAt: now(-1000 * 60 * 60 * 24 * 1),
        updatedAt: now(-1000 * 60 * 60 * 24 * 1 + 1000 * 60 * 3),
      },
    ];

    const reports = [
      {
        id: "rpt_q4_financial_review",
        userId: DEMO_USER_ID,
        documentId: "doc_q4_financial_review",
        summaryShort:
          "Q4 performance improved on revenue and operating margin, but cash conversion and delayed enterprise collections need executive attention before the next board review.",
        summaryLong:
          "The financial review shows a strong close to the year, with enterprise renewals, services expansion, and operating discipline contributing to margin improvement. The report also flags risk around slower receivables, concentration in three strategic accounts, and delayed procurement approvals. Leadership should treat the quarter as healthy but not frictionless: revenue quality is improving, while cash timing and customer concentration deserve tighter controls.",
        keyPoints: [
          "Revenue growth was led by enterprise renewals and multi-year service expansions.",
          "Operating expenses stayed below the revised plan due to controlled hiring and vendor consolidation.",
          "Accounts receivable aging increased, mostly from two large customers with extended approval cycles.",
          "Gross margin improved after renegotiating infrastructure and support contracts.",
          "Forecast accuracy improved, but the sales pipeline still depends heavily on late-stage enterprise decisions.",
        ],
        actionItems: [
          "Review receivables over 45 days with finance and customer success.",
          "Prepare a board-ready note on enterprise customer concentration risk.",
          "Lock Q1 vendor renewal assumptions before the forecast freeze.",
          "Create an escalation path for delayed procurement approvals.",
        ],
        sentiment: "positive",
        recommendedNextSteps: [
          "Schedule a finance leadership review focused on cash conversion.",
          "Build a customer concentration dashboard for weekly executive visibility.",
          "Attach collection-risk notes to the Q1 forecast package.",
        ],
        aiModel: "static-insight-engine-v1",
        confidence: 91,
        createdAt: now(-1000 * 60 * 60 * 24 * 3 + 1000 * 60 * 10),
        updatedAt: now(-1000 * 60 * 60 * 24 * 3 + 1000 * 60 * 10),
      },
      {
        id: "rpt_vendor_contract_2026",
        userId: DEMO_USER_ID,
        documentId: "doc_vendor_contract_2026",
        summaryShort:
          "The vendor contract is commercially useful but includes renewal, liability, and termination terms that should be reviewed before signature.",
        summaryLong:
          "The contract establishes a workable vendor relationship for 2026 with defined service obligations, support windows, and pricing commitments. The main concerns are automatic renewal language, limited service-credit remedies, broad confidentiality obligations, and liability caps that may not match operational exposure. The document should move forward only after legal and procurement align on termination rights, data handling responsibilities, and renewal notification controls.",
        keyPoints: [
          "The agreement includes an automatic renewal clause unless notice is sent before the renewal window.",
          "Service credits appear to be the primary remedy for missed uptime commitments.",
          "The liability cap may be too low for incidents involving confidential business information.",
          "Pricing is stable for the first term but contains adjustment language for renewal periods.",
          "Data handling duties are present but should be reconciled with internal security policy.",
        ],
        actionItems: [
          "Ask legal to review renewal notice, termination, and liability language.",
          "Confirm whether service credits are sufficient for operational disruption risk.",
          "Add renewal reminder dates to the procurement calendar.",
          "Request a vendor security addendum before execution.",
        ],
        sentiment: "neutral",
        recommendedNextSteps: [
          "Create a redline package with the three highest-risk clauses.",
          "Hold a 30-minute procurement and legal review before approval.",
          "Store renewal dates in the contract management system.",
        ],
        aiModel: "static-insight-engine-v1",
        confidence: 88,
        createdAt: now(-1000 * 60 * 60 * 24 * 5 + 1000 * 60 * 8),
        updatedAt: now(-1000 * 60 * 60 * 24 * 5 + 1000 * 60 * 8),
      },
      {
        id: "rpt_patient_summary_report",
        userId: DEMO_USER_ID,
        documentId: "doc_patient_summary_report",
        summaryShort:
          "The medical summary indicates stable progress with several follow-up tasks related to labs, medication review, and specialist coordination.",
        summaryLong:
          "The patient summary describes a generally stable clinical picture with improvement against prior symptoms and no immediate escalation noted in the readable text. The document still contains multiple care coordination needs: pending lab review, medication reconciliation, and follow-up scheduling. The report should be treated as operational support rather than medical advice, with clinical decisions remaining with qualified healthcare professionals.",
        keyPoints: [
          "The patient appears stable compared with the previous visit notes.",
          "Follow-up labs and medication reconciliation are the most concrete next actions.",
          "Specialist coordination may be needed if symptoms change or lab results are abnormal.",
          "The document references care-plan adherence and continued monitoring.",
        ],
        actionItems: [
          "Review pending lab results when available.",
          "Confirm current medication list with the care team.",
          "Schedule the next follow-up appointment.",
          "Escalate new or worsening symptoms to the responsible clinician.",
        ],
        sentiment: "positive",
        recommendedNextSteps: [
          "Route the summary to the care coordinator for task tracking.",
          "Add follow-up dates to the patient workflow system.",
          "Keep a clinician in the loop for interpretation and decisions.",
        ],
        aiModel: "static-insight-engine-v1",
        confidence: 84,
        createdAt: now(-1000 * 60 * 60 * 24 * 7 + 1000 * 60 * 6),
        updatedAt: now(-1000 * 60 * 60 * 24 * 7 + 1000 * 60 * 6),
      },
    ];

    const emailLogs = [
      {
        id: "email_q4_finance_cfo",
        userId: DEMO_USER_ID,
        reportId: "rpt_q4_financial_review",
        sentTo: "cfo@northstar.example",
        status: "drafted",
        optionalMessage: "For Friday board prep.",
        createdAt: now(-1000 * 60 * 60 * 24 * 2),
      },
    ];

    const preferences = {
      [DEMO_USER_ID]: {
        emailNotifications: true,
        defaultExportFormat: "Email summary",
        aiUsageLimit: 250,
      },
    };

    write(KEYS.users, users);
    write(KEYS.documents, documents);
    write(KEYS.reports, reports);
    write(KEYS.emailLogs, emailLogs);
    write(KEYS.preferences, preferences);
    write(KEYS.version, DB_VERSION);
  }

  function ensureSeeded() {
    const version = localStorage.getItem(KEYS.version);
    const users = read(KEYS.users, []);
    if (version !== DB_VERSION || !Array.isArray(users) || users.length === 0) {
      seedData();
    }
  }

  function getUsers() {
    ensureSeeded();
    return read(KEYS.users, []);
  }

  function saveUsers(users) {
    write(KEYS.users, users);
  }

  function getDocuments() {
    ensureSeeded();
    return read(KEYS.documents, []);
  }

  function saveDocuments(documents) {
    write(KEYS.documents, documents);
  }

  function getReports() {
    ensureSeeded();
    return read(KEYS.reports, []);
  }

  function saveReports(reports) {
    write(KEYS.reports, reports);
  }

  function getEmailLogs() {
    ensureSeeded();
    return read(KEYS.emailLogs, []);
  }

  function saveEmailLogs(emailLogs) {
    write(KEYS.emailLogs, emailLogs);
  }

  function getPreferences() {
    ensureSeeded();
    return read(KEYS.preferences, {});
  }

  function savePreferences(preferences) {
    write(KEYS.preferences, preferences);
  }

  function getSession() {
    return read(KEYS.session, null);
  }

  function setSession(userId) {
    const session = {
      token: uid("jwt_static"),
      userId,
      issuedAt: now(),
    };
    write(KEYS.session, session);
    return session;
  }

  function getCurrentUserSync() {
    ensureSeeded();
    const session = getSession();
    if (!session || !session.userId) return null;
    const user = getUsers().find((item) => item.id === session.userId);
    return user ? clone(user) : null;
  }

  function requireUser() {
    const user = getCurrentUserSync();
    if (!user) {
      const error = new Error("You need to sign in before accessing this workspace.");
      error.status = 401;
      throw error;
    }
    return user;
  }

  function sanitizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function publicUser(user) {
    const copy = clone(user);
    delete copy.passwordHash;
    return copy;
  }

  function documentWithReport(document, reports) {
    const report = reports.find((item) => item.documentId === document.id) || null;
    return {
      ...clone(document),
      report: report ? clone(report) : null,
    };
  }

  function reportWithDocument(report, documents, emailLogs) {
    const document = documents.find((item) => item.id === report.documentId) || null;
    const logs = emailLogs.filter((item) => item.reportId === report.id);
    return {
      ...clone(report),
      document: document ? clone(document) : null,
      emailLogs: clone(logs),
    };
  }

  async function signup(payload) {
    await delay();
    const name = String(payload?.name || "").trim();
    const email = sanitizeEmail(payload?.email);
    const password = String(payload?.password || "");

    if (name.length < 2) throw new Error("Enter your name to create a workspace.");
    if (!validateEmail(email)) throw new Error("Enter a valid business email address.");
    if (password.length < 8) throw new Error("Use at least 8 characters for your password.");

    const users = getUsers();
    if (users.some((user) => user.email === email)) {
      throw new Error("An account with this email already exists. Sign in instead.");
    }

    const user = {
      id: uid("user"),
      name,
      email,
      passwordHash: simpleHash(password),
      role: "Workspace Owner",
      company: "Document Intelligence Team",
      createdAt: now(),
      updatedAt: now(),
    };
    users.push(user);
    saveUsers(users);

    const preferences = getPreferences();
    preferences[user.id] = {
      emailNotifications: true,
      defaultExportFormat: "Email summary",
      aiUsageLimit: 100,
    };
    savePreferences(preferences);

    const session = setSession(user.id);
    return { token: session.token, user: publicUser(user) };
  }

  async function login(payload) {
    await delay();
    const email = sanitizeEmail(payload?.email);
    const password = String(payload?.password || "");
    const user = getUsers().find((item) => item.email === email);
    if (!user || user.passwordHash !== simpleHash(password)) {
      throw new Error("The email or password does not match a DocuInsight workspace.");
    }
    const session = setSession(user.id);
    return { token: session.token, user: publicUser(user) };
  }

  async function getCurrentUser() {
    await delay(60);
    const user = getCurrentUserSync();
    return user ? publicUser(user) : null;
  }

  async function logout() {
    await delay(40);
    localStorage.removeItem(KEYS.session);
    return { ok: true };
  }

  async function updateProfile(payload) {
    await delay();
    const currentUser = requireUser();
    const users = getUsers();
    const userIndex = users.findIndex((item) => item.id === currentUser.id);
    if (userIndex === -1) throw new Error("Profile not found.");

    const name = String(payload?.name || "").trim();
    const company = String(payload?.company || "").trim();
    const role = String(payload?.role || "").trim();
    if (name.length < 2) throw new Error("Enter a display name.");

    users[userIndex] = {
      ...users[userIndex],
      name,
      company: company || users[userIndex].company,
      role: role || users[userIndex].role,
      updatedAt: now(),
    };
    saveUsers(users);
    return publicUser(users[userIndex]);
  }

  async function getPreferencesForCurrentUser() {
    await delay(60);
    const user = requireUser();
    const preferences = getPreferences();
    return clone(preferences[user.id] || {});
  }

  async function updatePreferences(payload) {
    await delay();
    const user = requireUser();
    const preferences = getPreferences();
    preferences[user.id] = {
      ...(preferences[user.id] || {}),
      emailNotifications: Boolean(payload?.emailNotifications),
      defaultExportFormat: payload?.defaultExportFormat || "Email summary",
      aiUsageLimit: Number(payload?.aiUsageLimit || preferences[user.id]?.aiUsageLimit || 100),
    };
    savePreferences(preferences);
    return clone(preferences[user.id]);
  }

  async function listDocuments() {
    await delay();
    const user = requireUser();
    const reports = getReports();
    return getDocuments()
      .filter((document) => document.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((document) => documentWithReport(document, reports));
  }

  async function getDocument(id) {
    await delay(80);
    const user = requireUser();
    const document = getDocuments().find((item) => item.id === id && item.userId === user.id);
    if (!document) {
      const error = new Error("Document not found.");
      error.status = 404;
      throw error;
    }
    return documentWithReport(document, getReports());
  }

  async function getDocumentStatus(id) {
    const document = await getDocument(id);
    return {
      id: document.id,
      status: document.status,
      progressStage: document.progressStage,
      errorMessage: document.errorMessage,
      reportId: document.report?.id || null,
      updatedAt: document.updatedAt,
    };
  }

  async function createDocument(payload) {
    await delay();
    const user = requireUser();
    const fileName = String(payload?.fileName || "document.pdf").trim();
    const fileSize = Number(payload?.fileSize || 0);
    const document = {
      id: uid("doc"),
      userId: user.id,
      fileName,
      fileUrl: payload?.fileUrl || `local-browser://${fileName}`,
      fileSize,
      pageCount: Number(payload?.pageCount || 0),
      status: payload?.status || "uploaded",
      progressStage: payload?.progressStage || "Document uploaded",
      errorMessage: "",
      createdAt: now(),
      updatedAt: now(),
    };
    const documents = getDocuments();
    documents.push(document);
    saveDocuments(documents);
    return clone(document);
  }

  async function updateDocument(id, patch) {
    await delay(70);
    const user = requireUser();
    const documents = getDocuments();
    const index = documents.findIndex((item) => item.id === id && item.userId === user.id);
    if (index === -1) throw new Error("Document not found.");
    documents[index] = {
      ...documents[index],
      ...patch,
      updatedAt: now(),
    };
    saveDocuments(documents);
    return clone(documents[index]);
  }

  async function createReport(payload) {
    await delay();
    const user = requireUser();
    const documents = getDocuments();
    const document = documents.find((item) => item.id === payload?.documentId && item.userId === user.id);
    if (!document) throw new Error("Cannot create a report for an unknown document.");

    const reports = getReports().filter((item) => item.documentId !== document.id);
    const report = {
      id: uid("rpt"),
      userId: user.id,
      documentId: document.id,
      summaryShort: payload?.shortSummary || payload?.summaryShort || "",
      summaryLong: payload?.longSummary || payload?.summaryLong || "",
      keyPoints: Array.isArray(payload?.keyInsights) ? payload.keyInsights : payload?.keyPoints || [],
      actionItems: Array.isArray(payload?.actionItems) ? payload.actionItems : [],
      sentiment: payload?.sentiment || "neutral",
      recommendedNextSteps: Array.isArray(payload?.recommendedNextSteps) ? payload.recommendedNextSteps : [],
      aiModel: payload?.aiModel || "static-insight-engine-v1",
      confidence: Number(payload?.confidence || 82),
      createdAt: now(),
      updatedAt: now(),
    };
    reports.push(report);
    saveReports(reports);
    return clone(report);
  }

  async function listReports(filters = {}) {
    await delay();
    const user = requireUser();
    const documents = getDocuments();
    let rows = getReports()
      .filter((report) => report.userId === user.id)
      .map((report) => reportWithDocument(report, documents, getEmailLogs()));

    const search = String(filters.search || "").trim().toLowerCase();
    if (search) {
      rows = rows.filter((report) => {
        const haystack = [
          report.document?.fileName,
          report.summaryShort,
          report.summaryLong,
          report.sentiment,
          ...(report.keyPoints || []),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(search);
      });
    }

    if (filters.status && filters.status !== "all") {
      rows = rows.filter((report) => report.document?.status === filters.status);
    }

    if (filters.sentiment && filters.sentiment !== "all") {
      rows = rows.filter((report) => report.sentiment === filters.sentiment);
    }

    rows.sort((a, b) => {
      if (filters.sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return rows;
  }

  async function getReport(id) {
    await delay();
    const user = requireUser();
    const report = getReports().find((item) => item.id === id && item.userId === user.id);
    if (!report) {
      const error = new Error("Report not found.");
      error.status = 404;
      throw error;
    }
    return reportWithDocument(report, getDocuments(), getEmailLogs());
  }

  async function deleteReport(id) {
    await delay();
    const user = requireUser();
    const reports = getReports();
    const report = reports.find((item) => item.id === id && item.userId === user.id);
    if (!report) throw new Error("Report not found.");
    saveReports(reports.filter((item) => item.id !== id));
    saveEmailLogs(getEmailLogs().filter((item) => item.reportId !== id));
    return { ok: true };
  }

  function createMailto(report, recipient, optionalMessage) {
    const subject = `DocuInsight report: ${report.document?.fileName || "Business document"}`;
    const bodyLines = [
      optionalMessage ? `${optionalMessage}\n` : "",
      `Document: ${report.document?.fileName || "Business document"}`,
      `Sentiment: ${report.sentiment}`,
      "",
      "Short summary:",
      report.summaryShort,
      "",
      "Key insights:",
      ...(report.keyPoints || []).map((item, index) => `${index + 1}. ${item}`),
      "",
      "Action items:",
      ...(report.actionItems || []).map((item, index) => `${index + 1}. ${item}`),
      "",
      "Generated in DocuInsight AI static edition.",
      `${location.origin}${location.pathname}#/reports/${report.id}`,
    ].filter(Boolean);

    return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
  }

  async function sendReportEmail(reportId, payload) {
    await delay(220);
    const user = requireUser();
    const recipient = sanitizeEmail(payload?.sentTo);
    if (!validateEmail(recipient)) throw new Error("Enter a valid recipient email address.");
    const report = await getReport(reportId);
    const log = {
      id: uid("email"),
      userId: user.id,
      reportId,
      sentTo: recipient,
      status: "drafted",
      optionalMessage: String(payload?.message || "").trim(),
      createdAt: now(),
    };
    const logs = getEmailLogs();
    logs.push(log);
    saveEmailLogs(logs);
    return {
      log: clone(log),
      mailto: createMailto(report, recipient, log.optionalMessage),
      note: "Static edition opens a prefilled email draft and stores the export log locally.",
    };
  }

  async function getMetrics() {
    await delay();
    const user = requireUser();
    const documents = getDocuments().filter((document) => document.userId === user.id);
    const reports = getReports().filter((report) => report.userId === user.id);
    const emailLogs = getEmailLogs().filter((log) => log.userId === user.id);
    const storageUsed = documents.reduce((sum, document) => sum + Number(document.fileSize || 0), 0);
    return {
      totalDocuments: documents.length,
      reportsGenerated: reports.length,
      processing: documents.filter((document) => ["uploaded", "processing"].includes(document.status)).length,
      failedReports: documents.filter((document) => document.status === "failed").length,
      completed: documents.filter((document) => document.status === "completed").length,
      emailExports: emailLogs.length,
      storageUsed,
      aiUsageCount: reports.length,
    };
  }

  async function loadDemoDataForCurrentUser() {
    await delay();
    const user = requireUser();
    if (user.id === DEMO_USER_ID) {
      seedData();
      setSession(DEMO_USER_ID);
      return { ok: true, message: "Demo workspace refreshed." };
    }

    const sourceDocuments = seedCloneForUser(getDocuments().filter((item) => item.userId === DEMO_USER_ID), user.id, "doc");
    const idMap = new Map();
    sourceDocuments.forEach((document) => {
      const originalId = document.__sourceId;
      delete document.__sourceId;
      idMap.set(originalId, document.id);
    });

    const sourceReports = getReports()
      .filter((item) => item.userId === DEMO_USER_ID)
      .map((report) => {
        const copy = clone(report);
        copy.id = uid("rpt");
        copy.userId = user.id;
        copy.documentId = idMap.get(report.documentId) || report.documentId;
        copy.createdAt = now(-1000 * 60 * 20);
        copy.updatedAt = now(-1000 * 60 * 18);
        return copy;
      });

    saveDocuments([...getDocuments().filter((item) => item.userId !== user.id), ...sourceDocuments]);
    saveReports([...getReports().filter((item) => item.userId !== user.id), ...sourceReports]);
    saveEmailLogs(getEmailLogs().filter((item) => item.userId !== user.id));
    return { ok: true, message: "Portfolio demo data loaded into your workspace." };
  }

  function seedCloneForUser(items, userId, prefix) {
    return items.map((item) => {
      const copy = clone(item);
      copy.__sourceId = item.id;
      copy.id = uid(prefix);
      copy.userId = userId;
      copy.createdAt = now(-1000 * 60 * 30);
      copy.updatedAt = now(-1000 * 60 * 22);
      return copy;
    });
  }

  async function resetWorkspace() {
    await delay();
    const user = requireUser();
    if (user.id === DEMO_USER_ID) {
      seedData();
      setSession(DEMO_USER_ID);
      return { ok: true, message: "Demo workspace restored." };
    }
    saveDocuments(getDocuments().filter((item) => item.userId !== user.id));
    saveReports(getReports().filter((item) => item.userId !== user.id));
    saveEmailLogs(getEmailLogs().filter((item) => item.userId !== user.id));
    return { ok: true, message: "Workspace reports and documents cleared." };
  }

  async function request(method, path, payload = {}) {
    const normalizedMethod = String(method || "GET").toUpperCase();
    const cleanPath = String(path || "").replace(/\/$/, "") || "/";

    if (normalizedMethod === "POST" && cleanPath === "/auth/signup") return signup(payload);
    if (normalizedMethod === "POST" && cleanPath === "/auth/login") return login(payload);
    if (normalizedMethod === "GET" && cleanPath === "/auth/me") return getCurrentUser();
    if (normalizedMethod === "POST" && cleanPath === "/auth/logout") return logout();
    if (normalizedMethod === "GET" && cleanPath === "/documents") return listDocuments();
    if (normalizedMethod === "POST" && cleanPath === "/documents/upload") return createDocument(payload);
    if (normalizedMethod === "GET" && cleanPath === "/reports") return listReports(payload);
    if (normalizedMethod === "GET" && cleanPath === "/metrics") return getMetrics();

    const documentStatusMatch = cleanPath.match(/^\/documents\/([^/]+)\/status$/);
    if (normalizedMethod === "GET" && documentStatusMatch) return getDocumentStatus(documentStatusMatch[1]);

    const documentMatch = cleanPath.match(/^\/documents\/([^/]+)$/);
    if (documentMatch) {
      if (normalizedMethod === "GET") return getDocument(documentMatch[1]);
      if (normalizedMethod === "PATCH") return updateDocument(documentMatch[1], payload);
    }

    const reportEmailMatch = cleanPath.match(/^\/reports\/([^/]+)\/email$/);
    if (normalizedMethod === "POST" && reportEmailMatch) return sendReportEmail(reportEmailMatch[1], payload);

    const reportMatch = cleanPath.match(/^\/reports\/([^/]+)$/);
    if (reportMatch) {
      if (normalizedMethod === "GET") return getReport(reportMatch[1]);
      if (normalizedMethod === "DELETE") return deleteReport(reportMatch[1]);
    }

    const error = new Error(`Static API route not implemented: ${normalizedMethod} ${cleanPath}`);
    error.status = 404;
    throw error;
  }

  ensureSeeded();

  window.StaticApi = {
    endpoints: {
      signup: "POST /auth/signup",
      login: "POST /auth/login",
      me: "GET /auth/me",
      upload: "POST /documents/upload",
      documents: "GET /documents",
      documentStatus: "GET /documents/:id/status",
      reports: "GET /reports",
      report: "GET /reports/:id",
      emailReport: "POST /reports/:id/email",
    },
    request,
    signup,
    login,
    logout,
    getCurrentUser,
    updateProfile,
    getPreferences: getPreferencesForCurrentUser,
    updatePreferences,
    listDocuments,
    getDocument,
    getDocumentStatus,
    createDocument,
    updateDocument,
    createReport,
    listReports,
    getReport,
    deleteReport,
    sendReportEmail,
    getMetrics,
    loadDemoDataForCurrentUser,
    resetWorkspace,
    utils: {
      uid,
      now,
      simpleHash,
    },
  };
})();
