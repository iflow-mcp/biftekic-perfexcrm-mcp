import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import FormData from 'form-data';
import { ConfigurationManager } from '../config/ConfigurationManager.js';
import { 
  PerfexResponse, 
  PerfexAPIError, 
  RequestConfig
} from '../types/http.js';

export class PerfexHttpClient {
  private static instance: PerfexHttpClient;
  private axiosInstance: AxiosInstance;
  private config: ConfigurationManager;

  protected constructor() {
    this.config = ConfigurationManager.getInstance();
    this.axiosInstance = this.createAxiosInstance();
    this.setupInterceptors();
  }

  public static getInstance(): PerfexHttpClient {
    if (!PerfexHttpClient.instance) {
      PerfexHttpClient.instance = new PerfexHttpClient();
    }
    return PerfexHttpClient.instance;
  }

  private createAxiosInstance(): AxiosInstance {
    const config = this.config.getConfig();
    
    return axios.create({
      baseURL: config.baseUrl,
      timeout: config.timeout,
      headers: {
        'authtoken': config.authToken,
      },
    });
  }

  private setupInterceptors(): void {
    // Request interceptor for logging
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const logLevel = this.config.getLogLevel();
        if (logLevel === 'debug') {
          console.error(`[PerfexMCP] ${config.method?.toUpperCase()} ${config.url}`);
          if (config.data) {
            console.error('[PerfexMCP] Request data:', 
              config.data instanceof FormData ? 'FormData' : config.data
            );
          }
        }
        return config;
      },
      (error) => {
        console.error('[PerfexMCP] Request error:', error.message);
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging and error handling
    this.axiosInstance.interceptors.response.use(
      (response) => {
        const logLevel = this.config.getLogLevel();
        if (logLevel === 'debug') {
          console.error(`[PerfexMCP] Response ${response.status} from ${response.config.url}`);
        }
        return response;
      },
      async (error: AxiosError) => {
        if (this.shouldRetry(error)) {
          return this.retryRequest(error);
        }
        return Promise.reject(this.transformError(error));
      }
    );
  }

  private shouldRetry(error: AxiosError): boolean {
    // Don't retry if no response (network error) or client errors (4xx)
    if (!error.response || error.response.status < 500) {
      return false;
    }

    // Check if we have retries left
    const config = error.config as any;
    const currentRetry = config._retryCount || 0;
    const maxRetries = this.config.getRetryAttempts();

    return currentRetry < maxRetries;
  }

  private async retryRequest(error: AxiosError): Promise<AxiosResponse> {
    const config = error.config as any;
    config._retryCount = (config._retryCount || 0) + 1;

    const delay = this.calculateRetryDelay(config._retryCount);
    const logLevel = this.config.getLogLevel();
    
    if (logLevel === 'debug' || logLevel === 'info') {
      console.error(
        `[PerfexMCP] Retrying request (${config._retryCount}/${this.config.getRetryAttempts()}) after ${delay}ms`
      );
    }

    await new Promise(resolve => setTimeout(resolve, delay));
    return this.axiosInstance.request(config);
  }

  private calculateRetryDelay(retryCount: number): number {
    // Exponential backoff: 1s, 2s, 4s
    return Math.min(1000 * Math.pow(2, retryCount - 1), 4000);
  }

  private transformError(error: AxiosError): PerfexAPIError {
    if (error.response) {
      const { status, data } = error.response;
      let message = 'API request failed';

      // Extract error message from response
      if (data && typeof data === 'object') {
        if ('message' in data) {
          message = data.message as string;
        } else if ('error' in data) {
          message = data.error as string;
        }
      }

      // Add specific error messages
      switch (status) {
        case 401:
          message = 'Authentication failed. Please check your API token.';
          break;
        case 403:
          message = 'Access forbidden. You may not have permission for this operation.';
          break;
        case 404:
          message = 'Resource not found.';
          break;
        case 429:
          message = 'Rate limit exceeded. Please try again later.';
          break;
        case 500:
          message = 'Internal server error. Please try again later.';
          break;
      }

      return new PerfexAPIError(message, status, data);
    } else if (error.request) {
      return new PerfexAPIError(
        'Network Error. Please check your connection and PerfexCRM URL.',
        0
      );
    } else {
      return new PerfexAPIError(
        error.message || 'An unexpected error occurred.',
        0
      );
    }
  }

  private prepareFormData(data: Record<string, any>): FormData {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          // Handle arrays (e.g., for permissions, members)
          value.forEach((item, index) => {
            formData.append(`${key}[${index}]`, String(item));
          });
        } else if (typeof value === 'object' && !(value instanceof Buffer)) {
          // Handle nested objects (e.g., custom_fields)
          Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            formData.append(`${key}[${nestedKey}]`, String(nestedValue));
          });
        } else {
          formData.append(key, String(value));
        }
      }
    });

    return formData;
  }

  public async get<T = any>(
    endpoint: string, 
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    try {
      const response = await this.axiosInstance.get<PerfexResponse<T>>(
        endpoint,
        {
          params: config?.params,
          headers: config?.headers,
          timeout: config?.timeout,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  public async post<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    try {
      const formData = this.prepareFormData(data);
      const response = await this.axiosInstance.post<PerfexResponse<T>>(
        endpoint,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            ...config?.headers,
          },
          timeout: config?.timeout,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  public async put<T = any>(
    endpoint: string,
    data: Record<string, any>,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    try {
      const formData = this.prepareFormData(data);
      const response = await this.axiosInstance.put<PerfexResponse<T>>(
        endpoint,
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            ...config?.headers,
          },
          timeout: config?.timeout,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  public async delete<T = any>(
    endpoint: string,
    config?: RequestConfig
  ): Promise<PerfexResponse<T>> {
    try {
      const response = await this.axiosInstance.delete<PerfexResponse<T>>(
        endpoint,
        {
          headers: config?.headers,
          timeout: config?.timeout,
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Reset singleton for testing
  public static resetInstance(): void {
    PerfexHttpClient.instance = null as any;
  }
}