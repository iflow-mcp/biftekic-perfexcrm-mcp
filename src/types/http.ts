export interface PerfexResponse<T = any> {
  status: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PerfexErrorResponse {
  status: false;
  message: string;
  error?: string;
}

export interface RequestConfig {
  headers?: Record<string, string>;
  timeout?: number;
  params?: Record<string, any>;
}

export class PerfexAPIError extends Error {
  public readonly statusCode: number;
  public readonly response?: any;

  constructor(message: string, statusCode: number, response?: any) {
    super(message);
    this.name = 'PerfexAPIError';
    this.statusCode = statusCode;
    this.response = response;
  }
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}