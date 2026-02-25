export interface Survey {
  id: number;
  name: string;
  uploaded_at: string;
  status: "pending" | "processing" | "complete" | "failed";
  row_count: number;
}

export interface TopicFrequency {
  topic_id: number;
  topic_name: string;
  count: number;
}

export interface SentimentTrend {
  date: string;
  avg_sentiment: number;
  count: number;
}

export interface TopicSummary {
  id: number;
  name: string;
  keywords: string[];
  response_count: number;
  avg_sentiment: number;
}

export interface DashboardData {
  survey: Survey;
  topic_frequencies: TopicFrequency[];
  sentiment_trends: SentimentTrend[];
  topic_summaries: TopicSummary[];
  overall_sentiment: number;
  total_responses: number;
}

export interface SampleResponse {
  text: string;
  sentiment_score: number;
  sentiment_label: "positive" | "negative" | "neutral";
}

export interface DrillDownData {
  topic: TopicSummary;
  sample_responses: SampleResponse[];
  sentiment_distribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

export interface ProcessingStatus {
  survey_id: number;
  status: string;
  row_count: number;
}
