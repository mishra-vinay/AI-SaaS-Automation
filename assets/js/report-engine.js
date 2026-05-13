(function () {
  const STOP_WORDS = new Set(
    "a an and are as at be by for from has have if in into is it its of on or our that the their there this to was were will with within without about across after also before between can could may might should than then these those through under using while your you we they he she his her them not but per more most less each such any all over due new old next prior very".split(
      " "
    )
  );

  const DOC_TYPES = [
    {
      type: "Contract Review",
      keywords: ["contract", "agreement", "liability", "termination", "renewal", "clause", "vendor", "party"],
      nextSteps: [
        "Review commercial and legal risk with the accountable owner.",
        "Create a clause checklist for renewal, liability, termination, and data obligations.",
        "Track approval decisions in the contract management workflow.",
      ],
    },
    {
      type: "Financial Summary",
      keywords: ["revenue", "margin", "cash", "forecast", "expense", "profit", "quarter", "financial", "budget"],
      nextSteps: [
        "Validate the financial assumptions with finance leadership.",
        "Flag cash timing, forecast variance, and customer concentration risks.",
        "Prepare an executive-ready summary for the next operating review.",
      ],
    },
    {
      type: "Medical Report",
      keywords: ["patient", "diagnosis", "clinical", "symptom", "treatment", "lab", "medication", "doctor"],
      nextSteps: [
        "Route clinical interpretation to a qualified healthcare professional.",
        "Track follow-up appointments, labs, and medication reconciliation tasks.",
        "Keep patient-facing communication clear and non-diagnostic.",
      ],
    },
    {
      type: "Resume Screening",
      keywords: ["resume", "candidate", "experience", "skills", "education", "interview", "hiring", "role"],
      nextSteps: [
        "Compare the candidate profile against the hiring scorecard.",
        "Shortlist interview questions around the strongest and weakest evidence.",
        "Capture reviewer notes before moving to the next hiring stage.",
      ],
    },
    {
      type: "Meeting Notes",
      keywords: ["meeting", "agenda", "discussion", "follow", "owner", "deadline", "decision", "notes"],
      nextSteps: [
        "Assign clear owners and due dates for every unresolved follow-up.",
        "Send a concise decision recap to stakeholders.",
        "Review blockers in the next project checkpoint.",
      ],
    },
  ];

  const POSITIVE_WORDS = [
    "improve",
    "improved",
    "growth",
    "strong",
    "stable",
    "success",
    "positive",
    "approved",
    "complete",
    "completed",
    "effective",
    "opportunity",
    "healthy",
    "gain",
    "efficient",
  ];

  const NEGATIVE_WORDS = [
    "risk",
    "failed",
    "failure",
    "delay",
    "delayed",
    "issue",
    "concern",
    "decline",
    "negative",
    "breach",
    "missed",
    "problem",
    "urgent",
    "critical",
    "overdue",
    "loss",
  ];

  const ACTION_HINTS = [
    "must",
    "should",
    "need",
    "needs",
    "required",
    "require",
    "follow up",
    "review",
    "approve",
    "schedule",
    "send",
    "prepare",
    "confirm",
    "track",
    "assign",
    "update",
    "create",
  ];

  function delay(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  function normalize(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function splitSentences(text) {
    const normalized = normalize(text);
    if (!normalized) return [];
    return normalized
      .replace(/([.!?])\s+/g, "$1|")
      .split("|")
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length > 28)
      .slice(0, 220);
  }

  function tokenize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((word) => word.replace(/^-+|-+$/g, ""))
      .filter((word) => word.length > 3 && !STOP_WORDS.has(word));
  }

  function topTerms(text, limit = 9) {
    const frequencies = new Map();
    tokenize(text).forEach((word) => {
      frequencies.set(word, (frequencies.get(word) || 0) + 1);
    });
    return Array.from(frequencies.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word]) => word);
  }

  function detectDocumentType(text, fileName) {
    const haystack = `${fileName || ""} ${text}`.toLowerCase();
    const ranked = DOC_TYPES.map((candidate) => ({
      ...candidate,
      score: candidate.keywords.reduce((score, keyword) => score + (haystack.includes(keyword) ? 1 : 0), 0),
    })).sort((a, b) => b.score - a.score);

    return ranked[0].score > 0
      ? ranked[0]
      : {
          type: "Business Document",
          keywords: [],
          nextSteps: [
            "Validate the extracted summary against the original document.",
            "Assign owners for the action items with clear due dates.",
            "Share the report with stakeholders who need to make decisions.",
          ],
        };
  }

  function sentiment(text) {
    const tokens = tokenize(text);
    let score = 0;
    tokens.forEach((word) => {
      if (POSITIVE_WORDS.includes(word)) score += 1;
      if (NEGATIVE_WORDS.includes(word)) score -= 1;
    });
    if (score >= 3) return "positive";
    if (score <= -3) return "negative";
    return "neutral";
  }

  function scoreSentences(sentences, terms) {
    const termSet = new Set(terms);
    return sentences
      .map((sentence, index) => {
        const words = tokenize(sentence);
        const termScore = words.reduce((score, word) => score + (termSet.has(word) ? 2 : 0), 0);
        const actionScore = ACTION_HINTS.some((hint) => sentence.toLowerCase().includes(hint)) ? 4 : 0;
        const positionScore = Math.max(0, 4 - index * 0.04);
        const lengthPenalty = sentence.length > 260 ? -2 : 0;
        return { sentence, score: termScore + actionScore + positionScore + lengthPenalty, index };
      })
      .sort((a, b) => b.score - a.score || a.index - b.index);
  }

  function trimSentence(sentence, maxLength = 230) {
    const clean = normalize(sentence);
    if (clean.length <= maxLength) return clean;
    return `${clean.slice(0, maxLength).replace(/\s+\S*$/, "")}...`;
  }

  function uniqueSentences(items, limit) {
    const seen = new Set();
    const output = [];
    for (const item of items) {
      const value = trimSentence(typeof item === "string" ? item : item.sentence);
      const key = value.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 70);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      output.push(value);
      if (output.length >= limit) break;
    }
    return output;
  }

  function buildSummary(sentences, terms, docType, fileName, detectedSentiment) {
    const first = sentences[0] ? trimSentence(sentences[0], 190) : "The document contains business content that can be converted into structured insights and follow-up actions.";
    const termPhrase = terms.slice(0, 4).join(", ");
    const documentName = fileName || "the uploaded PDF";
    const shortSummary = `${docType.type} for ${documentName}: ${first}`;
    const longSummary = [
      `${documentName} was analyzed as a ${docType.type.toLowerCase()}. The strongest themes in the readable text are ${termPhrase || "stakeholder decisions, operational follow-up, and risk review"}.`,
      detectedSentiment === "negative"
        ? "The document contains language that suggests risk, delay, or unresolved issues, so the report prioritizes escalation and ownership clarity."
        : detectedSentiment === "positive"
          ? "The document has a constructive overall tone, with evidence of progress, stability, or useful opportunities."
          : "The document is balanced in tone, with both useful context and items that need review before decisions are made.",
      "The generated report is intended to help business users move from raw PDF review to a practical summary, insight list, and action plan.",
    ].join(" ");
    return { shortSummary, longSummary };
  }

  function extractActionItems(sentences, docType) {
    const actionSentences = sentences.filter((sentence) => {
      const lower = sentence.toLowerCase();
      return ACTION_HINTS.some((hint) => lower.includes(hint));
    });

    const extracted = uniqueSentences(actionSentences, 4).map((sentence) => {
      if (/^(review|prepare|schedule|send|confirm|track|assign|update|create)\b/i.test(sentence)) return sentence;
      return `Review and act on: ${sentence}`;
    });

    const fallback = {
      "Contract Review": [
        "Review renewal, termination, liability, and data handling clauses.",
        "Confirm the approval owner before signature.",
        "Track contract dates in the procurement calendar.",
      ],
      "Financial Summary": [
        "Validate key financial assumptions with the finance owner.",
        "Flag cash, margin, and forecast risks for leadership review.",
        "Prepare a short executive recap for the operating meeting.",
      ],
      "Medical Report": [
        "Confirm follow-up tasks with a qualified clinician.",
        "Track labs, appointments, and medication review actions.",
        "Avoid using this report as a substitute for medical advice.",
      ],
      "Resume Screening": [
        "Compare candidate evidence against the role scorecard.",
        "Prepare interview questions around gaps and strengths.",
        "Capture reviewer notes before advancing the candidate.",
      ],
      "Meeting Notes": [
        "Assign owners and due dates to open follow-ups.",
        "Send a decision recap to stakeholders.",
        "Review blockers in the next project checkpoint.",
      ],
      "Business Document": [
        "Validate the extracted points against the original PDF.",
        "Assign an owner for each follow-up item.",
        "Share the report with decision-makers.",
      ],
    };

    return uniqueSentences([...extracted, ...(fallback[docType.type] || fallback["Business Document"])], 5);
  }

  function confidenceScore(text, pageCount, truncated) {
    const charCount = normalize(text).length;
    let score = 76;
    if (charCount > 4000) score += 8;
    if (charCount > 12000) score += 4;
    if (pageCount > 2) score += 3;
    if (truncated) score -= 5;
    return Math.max(62, Math.min(94, score));
  }

  async function analyzeText(input) {
    await delay(720);
    const text = normalize(input?.text || "");
    if (text.replace(/\s/g, "").length < 60) {
      throw new Error("This PDF does not contain readable text. OCR support can be added in the next version.");
    }

    const fileName = input?.fileName || "uploaded-document.pdf";
    const docType = detectDocumentType(text, fileName);
    const terms = topTerms(text, 10);
    const sentences = splitSentences(text);
    const ranked = scoreSentences(sentences, terms);
    const detectedSentiment = sentiment(text);
    const summary = buildSummary(sentences, terms, docType, fileName, detectedSentiment);
    const keyInsights = uniqueSentences(ranked, 5);
    const actionItems = extractActionItems(sentences, docType);
    const recommendedNextSteps = uniqueSentences(docType.nextSteps, 4);

    return {
      shortSummary: summary.shortSummary,
      longSummary: summary.longSummary,
      keyInsights,
      actionItems,
      sentiment: detectedSentiment,
      recommendedNextSteps,
      aiModel: "static-insight-engine-v1",
      confidence: confidenceScore(text, input?.pageCount || 0, Boolean(input?.truncated)),
      detectedDocumentType: docType.type,
      terms,
    };
  }

  window.ReportEngine = {
    analyzeText,
    detectDocumentType,
    topTerms,
    sentiment,
  };
})();
