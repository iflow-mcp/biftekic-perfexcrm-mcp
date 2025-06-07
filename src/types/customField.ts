/**
 * Type definitions for PerfexCRM Custom Field entities and operations
 */

export type CustomFieldType = 
  | 'input' 
  | 'number' 
  | 'textarea' 
  | 'select' 
  | 'multiselect' 
  | 'date_picker' 
  | 'date_picker_time' 
  | 'colorpicker' 
  | 'checkbox' 
  | 'link';

export type CustomFieldEntity = 
  | 'customers' 
  | 'leads' 
  | 'staff' 
  | 'contacts' 
  | 'projects' 
  | 'tasks' 
  | 'invoices' 
  | 'estimates' 
  | 'expenses' 
  | 'contracts' 
  | 'proposals' 
  | 'items' 
  | 'subscriptions';

export interface CustomFieldDefinition {
  id: string;
  name: string;
  slug: string;
  type: CustomFieldType;
  options?: string;
  description?: string;
  required: boolean;
  only_admin: boolean;
  show_on_pdf: boolean;
  show_on_table: boolean;
  show_on_client_portal: boolean;
  field_order: number;
  active: boolean;
  belongs_to: CustomFieldEntity;
  date_created: string;
}

export interface CustomFieldValue {
  fieldid: string;
  relid: string;
  value: string;
  field_name?: string;
  field_type?: CustomFieldType;
  field_slug?: string;
}

export interface CustomFieldValueResponse {
  [fieldId: string]: string;
}

export interface GetCustomFieldDefinitionsRequest {
  entity?: CustomFieldEntity;
  active_only?: boolean;
}

export interface GetCustomFieldValuesRequest {
  entity: CustomFieldEntity;
  entity_id: number;
}

export interface SetCustomFieldValuesRequest {
  entity: CustomFieldEntity;
  entity_id: number;
  values: Record<string, string>; // field_id or slug -> value
}

export interface UpdateCustomFieldValueRequest {
  entity: CustomFieldEntity;
  entity_id: number;
  field_id: string;
  value: string;
}

export interface DeleteCustomFieldValueRequest {
  entity: CustomFieldEntity;
  entity_id: number;
  field_id: string;
}

export interface CustomFieldDefinitionResponse {
  success: boolean;
  data: CustomFieldDefinition[];
  message?: string;
}

export interface CustomFieldValueGetResponse {
  success: boolean;
  data: CustomFieldValueResponse;
  message?: string;
}

export interface CustomFieldValueSetResponse {
  success: boolean;
  data: {
    updated_fields: string[];
    values: CustomFieldValueResponse;
  };
  message?: string;
}