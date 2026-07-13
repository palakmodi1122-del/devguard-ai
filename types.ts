
export enum Severity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AnalysisIssue {
  line?: number;
  title: string;
  description: string;
  severity: Severity;
  suggestion: string;
}

export interface AnalysisResult {
  issues: AnalysisIssue[];
  summary: string;
  qualityScore: number; // 0-100
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH'
}

export interface ApiRequestHeader {
  key: string;
  value: string;
}

export interface ApiTestResult {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: unknown;
  duration: number;
  size: number;
}

export interface ApiHistoryItem {
  id: string;
  timestamp: number;
  method: HttpMethod;
  url: string;
  headers: ApiRequestHeader[];
  body: string;
  status?: number;
  auth?: AuthConfig;
}

export interface SecurityVulnerability {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  cwe?: string; // Common Weakness Enumeration ID
  remediation: string;
}

export interface SecurityScanResult {
  vulnerabilities: SecurityVulnerability[];
  securityScore: number;
}

export enum View {
  CODE_ANALYZER = 'CODE_ANALYZER',
  API_TESTER = 'API_TESTER',
  SECURITY_SCANNER = 'SECURITY_SCANNER',
  DOCUMENTATION = 'DOCUMENTATION',
  PROJECT_SETTINGS = 'PROJECT_SETTINGS'
}

// New Types for ApiTester Enhancements
export enum AuthType {
  NONE = 'NONE',
  BASIC = 'BASIC',
  BEARER = 'BEARER',
  API_KEY = 'API_KEY'
}

export interface AuthConfig {
  type: AuthType;
  username?: string;
  password?: string;
  token?: string;
  apiKeyKey?: string;
  apiKeyValue?: string;
  apiKeyLocation?: 'HEADER' | 'QUERY';
}

export interface SavedApiRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  headers: ApiRequestHeader[];
  body: string;
  auth: AuthConfig;
}

export interface EnvironmentVariable {
  key: string;
  value: string;
}

export type Theme = 'dark' | 'light' | 'dracula' | 'solarized';

export interface ProjectConfig {
  git: {
    enabled: boolean;
    provider: 'github' | 'gitlab' | 'bitbucket';
    username: string;
    token: string;
    repoUrl: string;
    branch: string;
  };
  analysis: {
    customRules: string;
    excludedFiles: string;
  };
  security: {
    severityThreshold: Severity;
    ignoreCWEs: string[];
  };
  externalApis: {
    name: string;
    key: string;
  }[];
}
