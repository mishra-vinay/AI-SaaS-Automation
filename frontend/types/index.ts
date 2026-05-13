export type DocumentStatus = "uploaded" | "processing" | "completed" | "failed";
export type Sentiment = "positive" | "neutral" | "negative";

export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
};

export type Document = {
  id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  status: DocumentStatus;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
  report?: Report | null;
};

export type Report = {
  id: string;
  documentId: string;
  summaryShort: string;
  summaryLong: string;
  keyPoints: string[];
  actionItems: string[];
  sentiment: Sentiment;
  recommendedNextSteps: string[];
  aiModel: string;
  createdAt: string;
  updatedAt: string;
  document?: Document;
  emailLogs?: EmailLog[];
};

export type EmailLog = {
  id: string;
  reportId: string;
  sentTo: string;
  status: "sent" | "failed" | "drafted";
  createdAt: string;
};
