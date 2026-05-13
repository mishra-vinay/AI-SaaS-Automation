(function () {
  const app = document.getElementById("app");
  const toastRegion = document.getElementById("toast-region");

  const state = {
    user: null,
    selectedFile: null,
    uploadBusy: false,
    sidebarOpen: false,
    reportFilters: {
      search: "",
      status: "all",
      sentiment: "all",
      sort: "newest",
    },
  };

  const navItems = [
    { label: "Dashboard", href: "#/dashboard", route: "/dashboard", icon: "D" },
    { label: "Upload Document", href: "#/upload", route: "/upload", icon: "U" },
    { label: "Reports", href: "#/reports", route: "/reports", icon: "R" },
    { label: "Settings", href: "#/settings", route: "/settings", icon: "S" },
  ];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function routePath() {
    const hash = window.location.hash.replace(/^#/, "");
    return hash || "/dashboard";
  }

  function navigate(path) {
    if (routePath() === path) {
      render();
      return;
    }
    window.location.hash = path;
  }

  function initials(name) {
    return String(name || "User")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U";
  }

  function formatDate(value) {
    if (!value) return "Not available";
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(value));
  }

  function formatDateTime(value) {
    if (!value) return "Not available";
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  }

  function formatBytes(bytes) {
    const size = Number(bytes || 0);
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }

  function compactNumber(value) {
    return new Intl.NumberFormat("en", { notation: "compact" }).format(Number(value || 0));
  }

  function statusBadge(status) {
    const clean = String(status || "draft").toLowerCase();
    return `<span class="badge badge-${escapeHtml(clean)}">${escapeHtml(clean)}</span>`;
  }

  function sentimentBadge(sentiment) {
    const clean = String(sentiment || "neutral").toLowerCase();
    return `<span class="badge badge-${escapeHtml(clean)}">${escapeHtml(clean)}</span>`;
  }

  function truncate(value, length = 120) {
    const text = String(value || "");
    return text.length > length ? `${text.slice(0, length).replace(/\s+\S*$/, "")}...` : text;
  }

  function friendlyError(error) {
    return error?.message || "Something went wrong. Please try again.";
  }

  function toast(title, message) {
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(message)}</span>`;
    toastRegion.appendChild(node);
    window.setTimeout(() => {
      node.style.opacity = "0";
      node.style.transform = "translateY(-8px)";
      window.setTimeout(() => node.remove(), 220);
    }, 3600);
  }

  function setFormError(form, message) {
    const errorNode = form.querySelector(".form-error");
    if (errorNode) errorNode.textContent = message || "";
  }

  function setButtonBusy(button, label) {
    if (!button) return () => {};
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = label;
    return () => {
      button.disabled = false;
      button.innerHTML = original;
    };
  }

  function authShell(mode) {
    const isSignup = mode === "signup";
    return `
      <section class="auth-page">
        <div class="auth-brand">
          <div class="auth-brand-top">
            <span class="brand-mark">DI</span>
            <span class="brand-name">DocuInsight AI</span>
          </div>
          <div>
            <span class="brand-kicker">PDF to business intelligence platform</span>
            <h1>Turn document review into decision-ready work.</h1>
            <p class="auth-brand-copy">
              Transform business documents into structured insights, summaries, action plans, and shareable reports.
              The static edition runs fully on Apache with browser-side processing and a local API facade.
            </p>
            <div class="use-case-grid">
              <div class="use-case-pill"><b>Contract Review</b><span>Surface renewal terms, risk language, and approval tasks.</span></div>
              <div class="use-case-pill"><b>Financial Summary</b><span>Extract board-ready findings from operating and revenue PDFs.</span></div>
              <div class="use-case-pill"><b>Meeting Notes</b><span>Convert discussion notes into owners, deadlines, and next steps.</span></div>
              <div class="use-case-pill"><b>Resume Screening</b><span>Summarize candidate evidence against a hiring scorecard.</span></div>
            </div>
          </div>
        </div>
        <div class="auth-panel">
          <article class="auth-card">
            <h2>${isSignup ? "Create your workspace" : "Sign in to your workspace"}</h2>
            <p>${isSignup ? "Start with a focused document intelligence workspace for PDF review, report history, and email-ready summaries." : "Access your dashboard, processing queue, report archive, and email export logs."}</p>
            <form id="${isSignup ? "signup-form" : "login-form"}" class="form-stack">
              ${
                isSignup
                  ? `<div class="form-row"><label for="name">Full name</label><input class="input" id="name" name="name" autocomplete="name" placeholder="Maya Chen" required /></div>`
                  : ""
              }
              <div class="form-row">
                <label for="email">Business email</label>
                <input class="input" id="email" name="email" type="email" autocomplete="email" placeholder="demo@docuinsight.ai" required />
              </div>
              <div class="form-row">
                <label for="password">Password</label>
                <input class="input" id="password" name="password" type="password" autocomplete="${isSignup ? "new-password" : "current-password"}" placeholder="Minimum 8 characters" required />
              </div>
              <div class="form-error" role="alert"></div>
              <button class="btn btn-primary btn-block" type="submit">${isSignup ? "Create workspace" : "Sign in"}</button>
            </form>
            <div class="auth-meta">
              <span>${isSignup ? "Already have a workspace?" : "New to DocuInsight?"}</span>
              <a href="#/${isSignup ? "login" : "signup"}">${isSignup ? "Sign in" : "Create account"}</a>
            </div>
            <div class="demo-strip">
              <b>Portfolio demo access</b><br />
              Email: <strong>demo@docuinsight.ai</strong><br />
              Password: <strong>demo1234</strong>
            </div>
          </article>
        </div>
      </section>
    `;
  }

  function bindAuth(mode) {
    const form = document.getElementById(mode === "signup" ? "signup-form" : "login-form");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      setFormError(form, "");
      const button = form.querySelector("button[type='submit']");
      const restore = setButtonBusy(button, mode === "signup" ? "Creating..." : "Signing in...");
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        if (mode === "signup") await window.StaticApi.signup(data);
        else await window.StaticApi.login(data);
        toast("Workspace ready", mode === "signup" ? "Your DocuInsight workspace has been created." : "You are signed in.");
        navigate("/dashboard");
      } catch (error) {
        setFormError(form, friendlyError(error));
      } finally {
        restore();
      }
    });
  }

  function layoutShell(content, activePath) {
    const nav = navItems
      .map((item) => {
        const active = activePath === item.route || (item.route === "/reports" && activePath.startsWith("/reports/"));
        return `
          <a class="nav-item ${active ? "active" : ""}" href="${item.href}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
          </a>
        `;
      })
      .join("");

    return `
      <div class="mobile-sidebar-backdrop ${state.sidebarOpen ? "open" : ""}" data-action="close-sidebar"></div>
      <div class="app-layout">
        <aside class="sidebar ${state.sidebarOpen ? "open" : ""}" aria-label="Primary navigation">
          <a class="sidebar-logo" href="#/dashboard">
            <span class="sidebar-logo-mark">DI</span>
            <span>DocuInsight AI</span>
          </a>
          <nav class="nav-list">${nav}</nav>
          <div class="sidebar-card">
            <b>Static API edition</b>
            <p>Auth, upload records, reports, and email logs persist in local browser storage so the app runs on Apache without Node.js.</p>
            <a class="btn btn-secondary" href="#/upload">Analyze PDF</a>
          </div>
        </aside>
        <section class="main-shell">
          <header class="topbar">
            <button class="btn btn-secondary mobile-menu-btn" data-action="open-sidebar" type="button">Menu</button>
            <div class="search-shell">
              <input id="global-search" placeholder="Search reports, contracts, financial reviews..." />
            </div>
            <div class="btn-row">
              <a class="btn btn-primary" href="#/upload">New report</a>
              <button class="btn btn-secondary" data-action="logout" type="button">Logout</button>
              <div class="user-chip" title="${escapeHtml(state.user?.email)}">
                <span class="avatar">${escapeHtml(initials(state.user?.name))}</span>
                <span>${escapeHtml(state.user?.name || "User")}</span>
              </div>
            </div>
          </header>
          ${content}
        </section>
      </div>
    `;
  }

  function bindLayout() {
    document.querySelectorAll("[data-action='open-sidebar']").forEach((button) => {
      button.addEventListener("click", () => {
        state.sidebarOpen = true;
        render();
      });
    });
    document.querySelectorAll("[data-action='close-sidebar']").forEach((button) => {
      button.addEventListener("click", () => {
        state.sidebarOpen = false;
        render();
      });
    });
    document.querySelectorAll(".nav-item, .sidebar-logo").forEach((link) => {
      link.addEventListener("click", () => {
        state.sidebarOpen = false;
      });
    });
    document.querySelectorAll("[data-action='logout']").forEach((button) => {
      button.addEventListener("click", async () => {
        await window.StaticApi.logout();
        state.user = null;
        toast("Signed out", "Your local session has been cleared.");
        navigate("/login");
      });
    });
    const globalSearch = document.getElementById("global-search");
    if (globalSearch) {
      globalSearch.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        state.reportFilters.search = globalSearch.value.trim();
        navigate("/reports");
      });
    }
  }

  function pageHeader(eyebrow, title, description, actionHtml = "") {
    return `
      <div class="page-header">
        <div>
          <p class="page-eyebrow">${escapeHtml(eyebrow)}</p>
          <h1 class="page-title">${escapeHtml(title)}</h1>
          <p class="page-description">${escapeHtml(description)}</p>
        </div>
        ${actionHtml ? `<div class="btn-row">${actionHtml}</div>` : ""}
      </div>
    `;
  }

  async function dashboardPage() {
    const [metrics, documents, reports] = await Promise.all([
      window.StaticApi.getMetrics(),
      window.StaticApi.listDocuments(),
      window.StaticApi.listReports({ sort: "newest" }),
    ]);
    const recentDocuments = documents.slice(0, 6);
    const recentReports = reports.slice(0, 5);

    return `
      <section class="page">
        ${pageHeader(
          "Command center",
          "Document intelligence for teams that move fast.",
          "Upload business PDFs, extract text in the browser, generate structured insights, and maintain a searchable report history without a Node.js backend.",
          `<a class="btn btn-primary" href="#/upload">Upload PDF</a><a class="btn btn-secondary" href="#/reports">View reports</a>`
        )}
        <div class="hero-panel">
          <div class="hero-copy">
            <h2>From dense PDFs to action-ready reports.</h2>
            <p>DocuInsight AI turns contracts, finance packs, clinical summaries, resumes, and meeting notes into concise summaries, key points, sentiment, and owner-ready action items.</p>
            <div class="btn-row">
              <a class="btn btn-primary" href="#/upload">Analyze a document</a>
              <button class="btn btn-secondary" data-action="load-demo" type="button">Load demo data</button>
            </div>
          </div>
          <div class="hero-widget" aria-label="Processing workflow">
            <div class="pipeline-step"><span class="step-dot"></span><div><b>1. Secure upload record</b><span>Validated PDF metadata is saved locally.</span></div></div>
            <div class="pipeline-step"><span class="step-dot amber"></span><div><b>2. Browser text extraction</b><span>Readable text is pulled with pdf.js.</span></div></div>
            <div class="pipeline-step"><span class="step-dot clay"></span><div><b>3. Static insight engine</b><span>Reports are generated and stored in history.</span></div></div>
          </div>
        </div>
        <div class="metrics-grid">
          ${metricCard("Total Documents", metrics.totalDocuments, "PDFs uploaded or queued")}
          ${metricCard("Reports Generated", metrics.reportsGenerated, "Completed insight reports")}
          ${metricCard("Processing", metrics.processing, "Documents in progress")}
          ${metricCard("Failed Reports", metrics.failedReports, "Need readable PDF text")}
        </div>
        <div class="content-grid">
          <article class="table-card">
            <div class="section-heading"><h2>Recent reports</h2><a class="text-link" href="#/reports">Open history</a></div>
            ${recentReports.length ? reportsTable(recentReports, false) : emptyState("No reports yet", "Upload your first PDF to generate structured business insights.", "Upload PDF", "#/upload")}
          </article>
          <aside class="card">
            <div class="section-heading"><h2>Document queue</h2></div>
            <ul class="insight-list">
              ${
                recentDocuments.length
                  ? recentDocuments
                      .map(
                        (document) => `
                  <li class="insight-item">
                    <span class="insight-number">${document.status === "completed" ? "OK" : document.status === "failed" ? "!" : "..."}</span>
                    <div>
                      <b>${escapeHtml(document.fileName)}</b>
                      <p class="muted">${escapeHtml(document.progressStage || document.status)} - ${formatBytes(document.fileSize)}</p>
                    </div>
                  </li>`
                      )
                      .join("")
                  : `<li class="insight-item"><span class="insight-number">0</span><div><b>No queue items</b><p class="muted">Upload a PDF to start processing.</p></div></li>`
              }
            </ul>
          </aside>
        </div>
      </section>
    `;
  }

  function metricCard(label, value, caption) {
    return `
      <article class="metric-card">
        <p>${escapeHtml(label)}</p>
        <strong>${compactNumber(value)}</strong>
        <small>${escapeHtml(caption)}</small>
      </article>
    `;
  }

  function reportsTable(reports, includePreview = true) {
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Document</th>
              ${includePreview ? "<th>Summary Preview</th>" : ""}
              <th>Status</th>
              <th>Sentiment</th>
              <th>Created</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${reports
              .map(
                (report) => `
                  <tr>
                    <td class="file-cell"><b>${escapeHtml(report.document?.fileName || "Document")}</b><span>${formatBytes(report.document?.fileSize || 0)} - ${escapeHtml(report.aiModel)}</span></td>
                    ${includePreview ? `<td>${escapeHtml(truncate(report.summaryShort, 136))}</td>` : ""}
                    <td>${statusBadge(report.document?.status || "completed")}</td>
                    <td>${sentimentBadge(report.sentiment)}</td>
                    <td>${formatDate(report.createdAt)}</td>
                    <td><a class="action-link" href="#/reports/${encodeURIComponent(report.id)}">View report</a></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function emptyState(title, description, actionLabel, href) {
    return `
      <div class="empty-state">
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(description)}</p>
        ${actionLabel && href ? `<a class="btn btn-primary" href="${href}">${escapeHtml(actionLabel)}</a>` : ""}
      </div>
    `;
  }

  async function bindDashboard() {
    const demoButton = document.querySelector("[data-action='load-demo']");
    if (!demoButton) return;
    demoButton.addEventListener("click", async () => {
      const restore = setButtonBusy(demoButton, "Loading...");
      try {
        const result = await window.StaticApi.loadDemoDataForCurrentUser();
        toast("Demo data ready", result.message);
        render();
      } catch (error) {
        toast("Could not load data", friendlyError(error));
      } finally {
        restore();
      }
    });
  }

  function uploadPage() {
    return `
      <section class="page">
        ${pageHeader(
          "Upload PDF",
          "Convert a document into a structured business report.",
          "Drop in a readable PDF. The static edition validates the file, extracts text in the browser, runs a local insight engine, and stores the generated report in your history."
        )}
        <div class="upload-grid">
          <article class="upload-card">
            <div id="dropzone" class="dropzone">
              <input id="pdf-input" type="file" accept="application/pdf,.pdf" aria-label="Upload PDF" />
              <div class="dropzone-inner">
                <span class="upload-symbol">PDF</span>
                <h2>Drop a business PDF here</h2>
                <p>PDF only. Maximum file size is 20MB. Scanned PDFs without selectable text will be rejected with an OCR-ready message.</p>
                <div id="file-preview" class="file-preview"></div>
              </div>
            </div>
            <div id="progress-shell" class="progress-shell">
              <div class="progress-bar"><div id="progress-fill" class="progress-fill"></div></div>
              <div class="progress-label"><span id="progress-text">Waiting for upload</span><span id="progress-percent">0%</span></div>
            </div>
            <div class="btn-row" style="margin-top: 18px;">
              <button id="start-upload" class="btn btn-primary" type="button">Generate report</button>
              <button id="clear-upload" class="btn btn-secondary" type="button">Clear file</button>
            </div>
            <p id="upload-error" class="form-error" role="alert" style="margin-top: 12px;"></p>
          </article>
          <aside class="card">
            <div class="section-heading"><h2>Processing stages</h2></div>
            <div class="timeline" id="upload-timeline">
              ${timelineItem("validate", "Validate PDF", "PDF only, non-empty, 20MB max.", "active")}
              ${timelineItem("extract", "Extract text", "Readable text is pulled from the document.")}
              ${timelineItem("analyze", "AI-style analysis", "Static insight engine creates JSON report data.")}
              ${timelineItem("save", "Save report", "History, status, and report details are persisted locally.")}
            </div>
            <div class="section-heading" style="margin-top: 24px;"><h2>Real use cases</h2></div>
            <div class="use-case-cards">
              <div class="use-case-card"><b>vendor-contract-2026.pdf</b><span>Contract risk, renewal terms, and approval tasks.</span></div>
              <div class="use-case-card"><b>Q4-financial-review.pdf</b><span>Financial summary, trends, and executive actions.</span></div>
              <div class="use-case-card"><b>client-meeting-notes.pdf</b><span>Decisions, owners, blockers, and follow-ups.</span></div>
            </div>
          </aside>
        </div>
      </section>
    `;
  }

  function timelineItem(key, title, description, status = "") {
    return `
      <div class="timeline-item ${status}" data-stage="${key}">
        <span class="timeline-marker">${status === "done" ? "OK" : status === "failed" ? "!" : ""}</span>
        <div><b>${escapeHtml(title)}</b><span>${escapeHtml(description)}</span></div>
      </div>
    `;
  }

  function setUploadError(message) {
    const node = document.getElementById("upload-error");
    if (node) node.textContent = message || "";
  }

  function setProgress(percent, text) {
    const shell = document.getElementById("progress-shell");
    const fill = document.getElementById("progress-fill");
    const label = document.getElementById("progress-text");
    const number = document.getElementById("progress-percent");
    if (shell) shell.classList.add("visible");
    if (fill) fill.style.width = `${percent}%`;
    if (label) label.textContent = text;
    if (number) number.textContent = `${percent}%`;
  }

  function setTimeline(stage, status) {
    document.querySelectorAll(".timeline-item").forEach((item) => {
      const itemStage = item.dataset.stage;
      item.classList.remove("active", "done", "failed");
      const marker = item.querySelector(".timeline-marker");
      if (marker) marker.textContent = "";
      const order = ["validate", "extract", "analyze", "save"];
      const stageIndex = order.indexOf(stage);
      const itemIndex = order.indexOf(itemStage);
      if (status === "failed" && itemStage === stage) {
        item.classList.add("failed");
        if (marker) marker.textContent = "!";
      } else if (itemIndex < stageIndex || status === "complete") {
        item.classList.add("done");
        if (marker) marker.textContent = "OK";
      } else if (itemStage === stage) {
        item.classList.add("active");
      }
    });
  }

  function renderFilePreview(file) {
    const preview = document.getElementById("file-preview");
    if (!preview) return;
    if (!file) {
      preview.classList.remove("visible");
      preview.innerHTML = "";
      return;
    }
    preview.classList.add("visible");
    preview.innerHTML = `
      <b>${escapeHtml(file.name)}</b><br />
      <span class="muted">${formatBytes(file.size)} - Ready for browser-side extraction</span>
    `;
  }

  function bindUpload() {
    const input = document.getElementById("pdf-input");
    const dropzone = document.getElementById("dropzone");
    const startButton = document.getElementById("start-upload");
    const clearButton = document.getElementById("clear-upload");

    const selectFile = (file) => {
      setUploadError("");
      try {
        window.PdfService.validatePdf(file);
        state.selectedFile = file;
        renderFilePreview(file);
        setProgress(0, "Ready to upload");
        setTimeline("validate", "active");
      } catch (error) {
        state.selectedFile = null;
        renderFilePreview(null);
        setUploadError(friendlyError(error));
      }
    };

    input?.addEventListener("change", (event) => selectFile(event.target.files?.[0]));
    dropzone?.addEventListener("dragover", (event) => {
      event.preventDefault();
      dropzone.classList.add("dragging");
    });
    dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));
    dropzone?.addEventListener("drop", (event) => {
      event.preventDefault();
      dropzone.classList.remove("dragging");
      selectFile(event.dataTransfer.files?.[0]);
    });
    clearButton?.addEventListener("click", () => {
      state.selectedFile = null;
      if (input) input.value = "";
      renderFilePreview(null);
      setProgress(0, "Waiting for upload");
      setUploadError("");
      setTimeline("validate", "active");
    });
    startButton?.addEventListener("click", () => startUploadProcessing(startButton));
  }

  async function startUploadProcessing(button) {
    if (state.uploadBusy) return;
    const file = state.selectedFile;
    setUploadError("");
    try {
      window.PdfService.validatePdf(file);
    } catch (error) {
      setUploadError(friendlyError(error));
      return;
    }

    state.uploadBusy = true;
    const restore = setButtonBusy(button, "Generating...");
    let documentRecord = null;

    try {
      setTimeline("validate", "active");
      setProgress(12, "Uploading document...");
      documentRecord = await window.StaticApi.createDocument({
        fileName: file.name,
        fileSize: file.size,
        fileUrl: `local-browser://${file.name}`,
        status: "uploaded",
        progressStage: "Uploading document...",
      });

      await window.StaticApi.updateDocument(documentRecord.id, {
        status: "processing",
        progressStage: "Extracting text...",
      });
      setTimeline("extract", "active");
      setProgress(34, "Extracting text...");
      const extraction = await window.PdfService.extractText(file);

      if (extraction.scanned) {
        throw new Error("This PDF does not contain readable text. OCR support can be added in the next version.");
      }

      await window.StaticApi.updateDocument(documentRecord.id, {
        pageCount: extraction.pageCount,
        progressStage: "AI is analyzing your document...",
      });
      setTimeline("analyze", "active");
      setProgress(63, "AI is analyzing your document...");
      const analysis = await window.ReportEngine.analyzeText({
        text: extraction.text,
        fileName: file.name,
        pageCount: extraction.pageCount,
        truncated: extraction.truncated,
      });

      setTimeline("save", "active");
      setProgress(84, "Generating report...");
      const report = await window.StaticApi.createReport({
        documentId: documentRecord.id,
        ...analysis,
      });
      await window.StaticApi.updateDocument(documentRecord.id, {
        status: "completed",
        pageCount: extraction.pageCount,
        progressStage: "Report ready",
        errorMessage: "",
      });
      setTimeline("save", "complete");
      setProgress(100, "Report ready");
      toast("Report generated", `${file.name} is ready for review.`);
      window.setTimeout(() => navigate(`/reports/${report.id}`), 700);
    } catch (error) {
      const message = friendlyError(error);
      if (documentRecord) {
        await window.StaticApi.updateDocument(documentRecord.id, {
          status: "failed",
          progressStage: "Processing failed",
          errorMessage: message,
        });
      }
      setTimeline(documentRecord ? "extract" : "validate", "failed");
      setProgress(100, "Processing failed");
      setUploadError(message === "This PDF does not contain readable text. OCR support can be added in the next version." ? message : "We could not process this document. Please upload a readable PDF and try again.");
      toast("Processing failed", message);
    } finally {
      state.uploadBusy = false;
      restore();
    }
  }

  async function reportsPage() {
    const reports = await window.StaticApi.listReports(state.reportFilters);
    const { search, status, sentiment, sort } = state.reportFilters;
    return `
      <section class="page">
        ${pageHeader(
          "Report history",
          "Searchable document intelligence archive.",
          "Filter by processing status, sentiment, or date to find the business reports your team already generated.",
          `<a class="btn btn-primary" href="#/upload">Upload PDF</a>`
        )}
        <article class="table-card">
          <div class="filter-bar">
            <input id="filter-search" class="input" value="${escapeHtml(search)}" placeholder="Search reports or file names" />
            <select id="filter-status" class="select">
              ${option("all", "All statuses", status)}
              ${option("completed", "Completed", status)}
              ${option("processing", "Processing", status)}
              ${option("failed", "Failed", status)}
            </select>
            <select id="filter-sentiment" class="select">
              ${option("all", "All sentiment", sentiment)}
              ${option("positive", "Positive", sentiment)}
              ${option("neutral", "Neutral", sentiment)}
              ${option("negative", "Negative", sentiment)}
            </select>
            <select id="filter-sort" class="select">
              ${option("newest", "Newest first", sort)}
              ${option("oldest", "Oldest first", sort)}
            </select>
          </div>
          ${
            reports.length
              ? reportsTable(reports, true)
              : emptyState("No reports match that view", "Adjust the filters or upload another readable PDF to create a new report.", "Upload PDF", "#/upload")
          }
        </article>
      </section>
    `;
  }

  function option(value, label, selected) {
    return `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
  }

  function bindReports() {
    const search = document.getElementById("filter-search");
    const status = document.getElementById("filter-status");
    const sentiment = document.getElementById("filter-sentiment");
    const sort = document.getElementById("filter-sort");
    let timer = null;
    search?.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        state.reportFilters.search = search.value.trim();
        render();
      }, 220);
    });
    status?.addEventListener("change", () => {
      state.reportFilters.status = status.value;
      render();
    });
    sentiment?.addEventListener("change", () => {
      state.reportFilters.sentiment = sentiment.value;
      render();
    });
    sort?.addEventListener("change", () => {
      state.reportFilters.sort = sort.value;
      render();
    });
  }

  async function reportDetailPage(reportId) {
    try {
      const report = await window.StaticApi.getReport(decodeURIComponent(reportId));
      return `
        <section class="page">
          <article class="report-header-card">
            <div>
              <p class="page-eyebrow">Report details</p>
              <h1 class="report-title">${escapeHtml(report.document?.fileName || "Business report")}</h1>
              <div class="report-meta">
                <span>${statusBadge(report.document?.status || "completed")}</span>
                <span>${sentimentBadge(report.sentiment)}</span>
                <span>${formatDateTime(report.createdAt)}</span>
                <span>${formatBytes(report.document?.fileSize || 0)}</span>
                <span>${escapeHtml(report.aiModel)}</span>
              </div>
            </div>
            <div class="report-actions">
              <button class="btn btn-secondary" data-action="email-report" data-report-id="${escapeHtml(report.id)}" type="button">Send Report</button>
              <button class="btn btn-secondary" data-action="export-json" data-report-id="${escapeHtml(report.id)}" type="button">Export JSON</button>
              <button class="btn btn-danger" data-action="delete-report" data-report-id="${escapeHtml(report.id)}" type="button">Delete</button>
            </div>
          </article>
          <div class="summary-grid">
            <article class="summary-card">
              <h3>Short summary</h3>
              <p>${escapeHtml(report.summaryShort)}</p>
            </article>
            <article class="summary-card">
              <h3>Detailed summary</h3>
              <p>${escapeHtml(report.summaryLong)}</p>
            </article>
          </div>
          <div class="report-grid">
            <div class="page">
              <article class="report-section">
                <div class="section-heading"><h2>Key insights</h2></div>
                <ul class="insight-list">
                  ${(report.keyPoints || [])
                    .map(
                      (item, index) => `<li class="insight-item"><span class="insight-number">${index + 1}</span><div>${escapeHtml(item)}</div></li>`
                    )
                    .join("")}
                </ul>
              </article>
              <article class="report-section">
                <div class="section-heading"><h2>Action items</h2></div>
                <ul class="action-list">
                  ${(report.actionItems || [])
                    .map(
                      (item) => `<li class="action-item"><span class="checkbox-visual">OK</span><div>${escapeHtml(item)}</div></li>`
                    )
                    .join("")}
                </ul>
              </article>
            </div>
            <aside class="page">
              <article class="summary-card">
                <h3>AI confidence</h3>
                <div class="confidence-ring" style="--score: ${Number(report.confidence || 82)}">${Number(report.confidence || 82)}%</div>
                <p>Confidence is estimated from readable text length, document coverage, and whether the content had to be truncated.</p>
              </article>
              <article class="report-section">
                <div class="section-heading"><h2>Recommended next steps</h2></div>
                <ul class="next-step-list">
                  ${(report.recommendedNextSteps || [])
                    .map((item) => `<li class="next-step-card">${escapeHtml(item)}</li>`)
                    .join("")}
                </ul>
              </article>
              <article class="report-section">
                <div class="section-heading"><h2>Email export log</h2></div>
                ${
                  report.emailLogs?.length
                    ? `<ul class="email-log-list">${report.emailLogs
                        .map(
                          (log) => `<li class="email-log-item"><b>${escapeHtml(log.sentTo)}</b><br /><span class="muted">${escapeHtml(log.status)} - ${formatDateTime(log.createdAt)}</span></li>`
                        )
                        .join("")}</ul>`
                    : `<p class="muted">No email exports yet. Use Send Report to open a prefilled email draft and save an export log.</p>`
                }
              </article>
            </aside>
          </div>
        </section>
      `;
    } catch (error) {
      return emptyState("Report not found", "The report may have been deleted or belongs to another local workspace.", "Back to reports", "#/reports");
    }
  }

  function bindReportDetail() {
    document.querySelectorAll("[data-action='email-report']").forEach((button) => {
      button.addEventListener("click", () => openEmailModal(button.dataset.reportId));
    });
    document.querySelectorAll("[data-action='export-json']").forEach((button) => {
      button.addEventListener("click", () => exportReportJson(button.dataset.reportId));
    });
    document.querySelectorAll("[data-action='delete-report']").forEach((button) => {
      button.addEventListener("click", async () => {
        const confirmed = window.confirm("Delete this report from the local history?");
        if (!confirmed) return;
        await window.StaticApi.deleteReport(button.dataset.reportId);
        toast("Report deleted", "The report and email logs were removed from local storage.");
        navigate("/reports");
      });
    });
  }

  async function openEmailModal(reportId) {
    const report = await window.StaticApi.getReport(reportId);
    document.body.classList.add("modal-open");
    const modal = document.createElement("div");
    modal.className = "modal-backdrop";
    modal.innerHTML = `
      <article class="modal-card">
        <h2>Send Report</h2>
        <p>Static edition creates a prefilled email draft through your default mail app and saves the export log locally.</p>
        <form id="email-form" class="form-stack">
          <div class="form-row">
            <label for="sentTo">Recipient email</label>
            <input class="input" id="sentTo" name="sentTo" type="email" placeholder="client@example.com" required />
          </div>
          <div class="form-row">
            <label for="message">Optional message</label>
            <textarea class="textarea" id="message" name="message" placeholder="Add a short note for the recipient."></textarea>
          </div>
          <div class="form-error" role="alert"></div>
          <div class="btn-row">
            <button class="btn btn-primary" type="submit">Open email draft</button>
            <button class="btn btn-secondary" data-action="close-modal" type="button">Cancel</button>
          </div>
        </form>
        <div class="demo-strip"><b>${escapeHtml(report.document?.fileName || "Report")}</b><br />${escapeHtml(truncate(report.summaryShort, 160))}</div>
      </article>
    `;
    document.body.appendChild(modal);

    const close = () => {
      modal.remove();
      document.body.classList.remove("modal-open");
    };
    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.dataset.action === "close-modal") close();
    });
    modal.querySelector("#email-form")?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      setFormError(form, "");
      const button = form.querySelector("button[type='submit']");
      const restore = setButtonBusy(button, "Preparing...");
      try {
        const payload = Object.fromEntries(new FormData(form).entries());
        const result = await window.StaticApi.sendReportEmail(reportId, payload);
        window.location.href = result.mailto;
        toast("Email draft opened", "The export log was saved in the report history.");
        close();
        render();
      } catch (error) {
        setFormError(form, friendlyError(error));
      } finally {
        restore();
      }
    });
  }

  async function exportReportJson(reportId) {
    try {
      const report = await window.StaticApi.getReport(reportId);
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${(report.document?.fileName || "docuinsight-report").replace(/\.pdf$/i, "")}-report.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast("Export ready", "The report JSON was generated in the browser.");
    } catch (error) {
      toast("Export failed", friendlyError(error));
    }
  }

  async function settingsPage() {
    const [metrics, preferences] = await Promise.all([window.StaticApi.getMetrics(), window.StaticApi.getPreferences()]);
    return `
      <section class="page">
        ${pageHeader(
          "Settings",
          "Workspace profile and static platform controls.",
          "Manage local profile details, email notification preferences, usage counters, and demo data for the Apache-only build."
        )}
        <div class="settings-grid">
          <article class="settings-card">
            <div class="section-heading"><h2>Profile</h2></div>
            <form id="profile-form" class="form-stack">
              <div class="form-row"><label for="profile-name">Name</label><input class="input" id="profile-name" name="name" value="${escapeHtml(state.user?.name || "")}" required /></div>
              <div class="form-row"><label for="profile-company">Company</label><input class="input" id="profile-company" name="company" value="${escapeHtml(state.user?.company || "")}" /></div>
              <div class="form-row"><label for="profile-role">Role</label><input class="input" id="profile-role" name="role" value="${escapeHtml(state.user?.role || "")}" /></div>
              <div class="form-error" role="alert"></div>
              <button class="btn btn-primary" type="submit">Save profile</button>
            </form>
          </article>
          <aside class="settings-card">
            <div class="section-heading"><h2>Usage</h2></div>
            <div class="stat-strip">
              <div class="stat-chip"><b>${compactNumber(metrics.aiUsageCount)}</b><span>AI-style reports</span></div>
              <div class="stat-chip"><b>${formatBytes(metrics.storageUsed)}</b><span>Local storage used</span></div>
              <div class="stat-chip"><b>${compactNumber(metrics.emailExports)}</b><span>Email exports</span></div>
            </div>
            <div class="section-heading" style="margin-top: 24px;"><h2>Preferences</h2></div>
            <form id="preferences-form" class="form-stack">
              <div class="form-row">
                <label for="defaultExportFormat">Default export format</label>
                <select class="select" id="defaultExportFormat" name="defaultExportFormat">
                  ${option("Email summary", "Email summary", preferences.defaultExportFormat || "Email summary")}
                  ${option("JSON archive", "JSON archive", preferences.defaultExportFormat || "Email summary")}
                </select>
              </div>
              <div class="form-row">
                <label for="aiUsageLimit">Monthly AI usage limit</label>
                <input class="input" id="aiUsageLimit" name="aiUsageLimit" type="number" min="10" value="${escapeHtml(preferences.aiUsageLimit || 100)}" />
              </div>
              <label class="action-item" style="cursor: pointer;">
                <input name="emailNotifications" type="checkbox" ${preferences.emailNotifications ? "checked" : ""} />
                <span>Email notification preference enabled</span>
              </label>
              <div class="form-error" role="alert"></div>
              <button class="btn btn-primary" type="submit">Save preferences</button>
            </form>
          </aside>
        </div>
        <article class="settings-card">
          <div class="section-heading"><h2>Demo controls</h2></div>
          <p class="muted">Use these controls to prepare portfolio demos or reset the local browser database before recording screenshots.</p>
          <div class="btn-row">
            <button class="btn btn-secondary" data-action="settings-load-demo" type="button">Load demo data</button>
            <button class="btn btn-danger" data-action="settings-reset" type="button">Reset workspace data</button>
          </div>
        </article>
      </section>
    `;
  }

  function bindSettings() {
    const profileForm = document.getElementById("profile-form");
    const preferencesForm = document.getElementById("preferences-form");

    profileForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      setFormError(profileForm, "");
      const restore = setButtonBusy(profileForm.querySelector("button"), "Saving...");
      try {
        await window.StaticApi.updateProfile(Object.fromEntries(new FormData(profileForm).entries()));
        toast("Profile saved", "Workspace profile details were updated locally.");
        render();
      } catch (error) {
        setFormError(profileForm, friendlyError(error));
      } finally {
        restore();
      }
    });

    preferencesForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      setFormError(preferencesForm, "");
      const data = Object.fromEntries(new FormData(preferencesForm).entries());
      data.emailNotifications = preferencesForm.querySelector("input[name='emailNotifications']")?.checked;
      const restore = setButtonBusy(preferencesForm.querySelector("button"), "Saving...");
      try {
        await window.StaticApi.updatePreferences(data);
        toast("Preferences saved", "Static workspace preferences were updated.");
        render();
      } catch (error) {
        setFormError(preferencesForm, friendlyError(error));
      } finally {
        restore();
      }
    });

    document.querySelector("[data-action='settings-load-demo']")?.addEventListener("click", async (event) => {
      const restore = setButtonBusy(event.currentTarget, "Loading...");
      try {
        const result = await window.StaticApi.loadDemoDataForCurrentUser();
        toast("Demo data ready", result.message);
        render();
      } catch (error) {
        toast("Demo load failed", friendlyError(error));
      } finally {
        restore();
      }
    });

    document.querySelector("[data-action='settings-reset']")?.addEventListener("click", async (event) => {
      if (!window.confirm("Reset local workspace documents, reports, and export logs?")) return;
      const restore = setButtonBusy(event.currentTarget, "Resetting...");
      try {
        const result = await window.StaticApi.resetWorkspace();
        toast("Workspace reset", result.message);
        render();
      } catch (error) {
        toast("Reset failed", friendlyError(error));
      } finally {
        restore();
      }
    });
  }

  async function renderProtected(path) {
    let page = "";
    let binder = () => {};

    if (path === "/dashboard" || path === "/") {
      page = await dashboardPage();
      binder = bindDashboard;
    } else if (path === "/upload") {
      page = uploadPage();
      binder = bindUpload;
    } else if (path === "/reports") {
      page = await reportsPage();
      binder = bindReports;
    } else if (path.startsWith("/reports/")) {
      page = await reportDetailPage(path.replace("/reports/", ""));
      binder = bindReportDetail;
    } else if (path === "/settings") {
      page = await settingsPage();
      binder = bindSettings;
    } else {
      page = emptyState("Page not found", "That route does not exist in the static workspace.", "Go to dashboard", "#/dashboard");
    }

    app.innerHTML = layoutShell(page, path);
    bindLayout();
    await binder();
  }

  async function render() {
    const path = routePath();
    state.user = await window.StaticApi.getCurrentUser();

    if (path === "/login" || path === "/signup") {
      if (state.user) {
        navigate("/dashboard");
        return;
      }
      app.innerHTML = authShell(path === "/signup" ? "signup" : "login");
      bindAuth(path === "/signup" ? "signup" : "login");
      return;
    }

    if (!state.user) {
      app.innerHTML = authShell("login");
      bindAuth("login");
      if (path !== "/login") window.history.replaceState(null, "", "#/login");
      return;
    }

    await renderProtected(path);
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("DOMContentLoaded", render);
})();

