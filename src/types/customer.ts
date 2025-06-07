export interface Customer {
  id: string;
  company: string;
  vat?: string;
  phonenumber?: string;
  website?: string;
  groups_in?: number[];
  default_language?: string;
  default_currency?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  billing_street?: string;
  billing_city?: string;
  billing_state?: string;
  billing_zip?: string;
  billing_country?: string;
  shipping_street?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_zip?: string;
  shipping_country?: string;
  partnership_type?: string;
  clientid?: string;
  status?: string;
  datecreated?: string;
  addedfrom?: string;
  [key: string]: any; // For custom fields and additional properties
}

export interface CreateCustomerRequest {
  company: string;
  vat?: string;
  phonenumber?: string;
  website?: string;
  groups_in?: number[];
  default_language?: string;
  default_currency?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  billing_street?: string;
  billing_city?: string;
  billing_state?: string;
  billing_zip?: string;
  billing_country?: string;
  shipping_street?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_zip?: string;
  shipping_country?: string;
  partnership_type?: string;
  custom_fields?: Record<string, any>;
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {
  // All fields are optional for updates except potentially the ID which is in the URL
}

export interface CustomerListResponse {
  status: boolean;
  data?: Customer[];
  message?: string;
}

export interface CustomerResponse {
  status: boolean;
  data?: Customer;
  message?: string;
}