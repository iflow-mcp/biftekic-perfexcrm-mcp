/**
 * Contact-related type definitions for Perfex CRM API
 */

/**
 * Contact permission types
 */
export enum ContactPermission {
  INVOICES = 1,
  ESTIMATES = 2,
  CONTRACTS = 3,
  PROPOSALS = 4,
  SUPPORT = 5,
  PROJECTS = 6
}

/**
 * Text direction options
 */
export type TextDirection = 'rtl' | 'ltr';

/**
 * Toggle options for boolean fields
 */
export type ToggleOption = 'on' | 'off';

/**
 * Base contact interface with common properties
 */
export interface BaseContact {
  firstname: string;
  lastname: string;
  email: string;
  title?: string;
  phonenumber?: string;
  direction?: TextDirection;
  password?: string;
  is_primary?: ToggleOption;
  donotsendwelcomeemail?: boolean;
  send_set_password_email?: boolean;
  permissions?: ContactPermission[];
  // Email notification settings
  invoice_emails?: string;
  estimate_emails?: string;
  credit_note_emails?: string;
  contract_emails?: string;
  task_emails?: string;
  project_emails?: string;
  ticket_emails?: string;
}

/**
 * Contact creation request
 */
export interface CreateContactRequest extends BaseContact {
  customer_id: number;
}

/**
 * Contact update request
 */
export interface UpdateContactRequest extends BaseContact {
  customer_id?: number;
}

/**
 * Contact response from API
 */
export interface ContactResponse {
  id: string;
  userid: string;
  is_primary: string;
  firstname: string;
  lastname: string;
  email: string;
  phonenumber: string;
  title: string;
  datecreated: string;
  password: string | null;
  new_pass_key: string | null;
  new_pass_key_requested: string | null;
  email_verified_at: string | null;
  email_verification_key: string | null;
  email_verification_sent_at: string | null;
  last_ip: string | null;
  last_login: string | null;
  last_password_change: string | null;
  active: string;
  profile_image: string | null;
  direction: string;
  invoice_emails: string;
  estimate_emails: string;
  credit_note_emails: string;
  contract_emails: string;
  task_emails: string;
  project_emails: string;
  ticket_emails: string;
  full_name: string;
}

/**
 * Contact search parameters
 */
export interface SearchContactsParams {
  keysearch: string;
}

/**
 * Get contacts parameters
 */
export interface GetContactsParams {
  customer_id: number;
  contact_id?: number;
}

/**
 * API response wrapper
 */
export interface ContactApiResponse<T = any> {
  status: boolean;
  message?: string;
  data?: T;
  error?: Record<string, string>;
}

/**
 * List of contacts response
 */
export interface ContactListResponse extends ContactApiResponse {
  data: ContactResponse[];
}

/**
 * Single contact response
 */
export interface SingleContactResponse extends ContactApiResponse {
  data: ContactResponse;
}

/**
 * Contact permission info
 */
export interface ContactPermissionInfo {
  id: ContactPermission;
  name: string;
  description: string;
}

/**
 * Available contact permissions with descriptions
 */
export const CONTACT_PERMISSIONS: ContactPermissionInfo[] = [
  { id: ContactPermission.INVOICES, name: 'Invoices', description: 'Access to view and manage invoices' },
  { id: ContactPermission.ESTIMATES, name: 'Estimates', description: 'Access to view and manage estimates' },
  { id: ContactPermission.CONTRACTS, name: 'Contracts', description: 'Access to view and manage contracts' },
  { id: ContactPermission.PROPOSALS, name: 'Proposals', description: 'Access to view and manage proposals' },
  { id: ContactPermission.SUPPORT, name: 'Support', description: 'Access to support tickets' },
  { id: ContactPermission.PROJECTS, name: 'Projects', description: 'Access to view and manage projects' }
];