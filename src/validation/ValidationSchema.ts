export interface ValidationRule {
  type: 'required' | 'string' | 'number' | 'email' | 'date' | 'enum' | 'array' | 'object' | 'min' | 'max' | 'pattern';
  message?: string;
  value?: any;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export class ValidationSchema {
  private rules: Map<string, ValidationRule[]> = new Map();

  public addRule(field: string, rule: ValidationRule): ValidationSchema {
    if (!this.rules.has(field)) {
      this.rules.set(field, []);
    }
    this.rules.get(field)!.push(rule);
    return this;
  }

  public validate(data: Record<string, any>): ValidationResult {
    const errors: ValidationError[] = [];

    // Check required fields
    for (const [field, rules] of this.rules) {
      const value = data[field];
      
      for (const rule of rules) {
        const error = this.validateField(field, value, rule);
        if (error) {
          errors.push(error);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private validateField(field: string, value: any, rule: ValidationRule): ValidationError | null {
    switch (rule.type) {
      case 'required':
        if (value === undefined || value === null || value === '') {
          return {
            field,
            message: rule.message || `${field} is required`,
            value,
          };
        }
        break;

      case 'string':
        if (value !== undefined && typeof value !== 'string') {
          return {
            field,
            message: rule.message || `${field} must be a string`,
            value,
          };
        }
        break;

      case 'number':
        if (value !== undefined && typeof value !== 'number' && !Number.isFinite(Number(value))) {
          return {
            field,
            message: rule.message || `${field} must be a number`,
            value,
          };
        }
        break;

      case 'email':
        if (value !== undefined && typeof value === 'string') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            return {
              field,
              message: rule.message || `${field} must be a valid email address`,
              value,
            };
          }
        }
        break;

      case 'date':
        if (value !== undefined && typeof value === 'string') {
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(value) || isNaN(Date.parse(value))) {
            return {
              field,
              message: rule.message || `${field} must be a valid date in YYYY-MM-DD format`,
              value,
            };
          }
        }
        break;

      case 'enum':
        if (value !== undefined && Array.isArray(rule.value) && !rule.value.includes(value)) {
          return {
            field,
            message: rule.message || `${field} must be one of: ${rule.value.join(', ')}`,
            value,
          };
        }
        break;

      case 'array':
        if (value !== undefined && !Array.isArray(value)) {
          return {
            field,
            message: rule.message || `${field} must be an array`,
            value,
          };
        }
        break;

      case 'object':
        if (value !== undefined && (typeof value !== 'object' || Array.isArray(value) || value === null)) {
          return {
            field,
            message: rule.message || `${field} must be an object`,
            value,
          };
        }
        break;

      case 'min':
        if (value !== undefined) {
          const numValue = typeof value === 'string' ? value.length : Number(value);
          if (numValue < rule.value) {
            return {
              field,
              message: rule.message || `${field} must be at least ${rule.value}`,
              value,
            };
          }
        }
        break;

      case 'max':
        if (value !== undefined) {
          const numValue = typeof value === 'string' ? value.length : Number(value);
          if (numValue > rule.value) {
            return {
              field,
              message: rule.message || `${field} must be at most ${rule.value}`,
              value,
            };
          }
        }
        break;

      case 'pattern':
        if (value !== undefined && typeof value === 'string') {
          const regex = new RegExp(rule.value);
          if (!regex.test(value)) {
            return {
              field,
              message: rule.message || `${field} does not match the required pattern`,
              value,
            };
          }
        }
        break;
    }

    return null;
  }
}

// Common validation schemas
export class CommonValidationSchemas {
  public static createCustomerSchema(): ValidationSchema {
    return new ValidationSchema()
      .addRule('company', { type: 'required' })
      .addRule('company', { type: 'string' })
      .addRule('company', { type: 'min', value: 1 })
      .addRule('email', { type: 'email' })
      .addRule('phonenumber', { type: 'string' })
      .addRule('website', { type: 'string' })
      .addRule('vat', { type: 'string' })
      .addRule('address', { type: 'string' })
      .addRule('city', { type: 'string' })
      .addRule('state', { type: 'string' })
      .addRule('zip', { type: 'string' })
      .addRule('country', { type: 'number' })
      .addRule('billing_street', { type: 'string' })
      .addRule('billing_city', { type: 'string' })
      .addRule('billing_state', { type: 'string' })
      .addRule('billing_zip', { type: 'string' })
      .addRule('billing_country', { type: 'number' })
      .addRule('shipping_street', { type: 'string' })
      .addRule('shipping_city', { type: 'string' })
      .addRule('shipping_state', { type: 'string' })
      .addRule('shipping_zip', { type: 'string' })
      .addRule('shipping_country', { type: 'number' })
      .addRule('custom_fields', { type: 'object' });
  }

  public static createProjectSchema(): ValidationSchema {
    return new ValidationSchema()
      .addRule('name', { type: 'required' })
      .addRule('name', { type: 'string' })
      .addRule('name', { type: 'min', value: 1 })
      .addRule('customer_id', { type: 'required' })
      .addRule('customer_id', { type: 'string' })
      .addRule('billing_type', { type: 'required' })
      .addRule('billing_type', { type: 'enum', value: ['1', '2', '3'] })
      .addRule('start_date', { type: 'required' })
      .addRule('start_date', { type: 'date' })
      .addRule('status', { type: 'required' })
      .addRule('status', { type: 'enum', value: ['1', '2', '3', '4', '5'] })
      .addRule('deadline', { type: 'date' })
      .addRule('project_cost', { type: 'string' })
      .addRule('estimated_hours', { type: 'string' })
      .addRule('project_rate_per_hour', { type: 'string' })
      .addRule('members', { type: 'array' })
      .addRule('tags', { type: 'string' })
      .addRule('description', { type: 'string' })
      .addRule('send_project_created_email', { type: 'enum', value: ['0', '1'] })
      .addRule('custom_fields', { type: 'object' });
  }

  public static createTaskSchema(): ValidationSchema {
    return new ValidationSchema()
      .addRule('name', { type: 'required' })
      .addRule('name', { type: 'string' })
      .addRule('name', { type: 'min', value: 1 })
      .addRule('rel_id', { type: 'required' })
      .addRule('rel_id', { type: 'string' })
      .addRule('rel_type', { type: 'required' })
      .addRule('rel_type', { type: 'enum', value: ['project', 'customer', 'lead', 'contract', 'ticket', 'expense', 'estimate', 'invoice', 'proposal'] })
      .addRule('description', { type: 'string' })
      .addRule('priority', { type: 'enum', value: ['1', '2', '3', '4'] })
      .addRule('startdate', { type: 'date' })
      .addRule('duedate', { type: 'date' })
      .addRule('assignees', { type: 'array' })
      .addRule('followers', { type: 'array' })
      .addRule('milestone_id', { type: 'string' })
      .addRule('is_public', { type: 'enum', value: ['0', '1'] })
      .addRule('billable', { type: 'enum', value: ['0', '1'] })
      .addRule('hourly_rate', { type: 'string' })
      .addRule('tags', { type: 'string' })
      .addRule('visible_to_customer', { type: 'enum', value: ['0', '1'] })
      .addRule('recurring', { type: 'enum', value: ['0', '1'] })
      .addRule('repeat_every', { type: 'string' })
      .addRule('recurring_type', { type: 'enum', value: ['day', 'week', 'month', 'year'] })
      .addRule('cycles', { type: 'string' })
      .addRule('custom_recurring', { type: 'enum', value: ['0', '1'] })
      .addRule('custom_fields', { type: 'object' });
  }

  public static updateCustomerSchema(): ValidationSchema {
    // Remove required rule for company in updates
    return new ValidationSchema()
      .addRule('company', { type: 'string' })
      .addRule('company', { type: 'min', value: 1 })
      .addRule('email', { type: 'email' })
      .addRule('phonenumber', { type: 'string' })
      .addRule('website', { type: 'string' })
      .addRule('vat', { type: 'string' })
      .addRule('address', { type: 'string' })
      .addRule('city', { type: 'string' })
      .addRule('state', { type: 'string' })
      .addRule('zip', { type: 'string' })
      .addRule('country', { type: 'number' })
      .addRule('billing_street', { type: 'string' })
      .addRule('billing_city', { type: 'string' })
      .addRule('billing_state', { type: 'string' })
      .addRule('billing_zip', { type: 'string' })
      .addRule('billing_country', { type: 'number' })
      .addRule('shipping_street', { type: 'string' })
      .addRule('shipping_city', { type: 'string' })
      .addRule('shipping_state', { type: 'string' })
      .addRule('shipping_zip', { type: 'string' })
      .addRule('shipping_country', { type: 'number' })
      .addRule('custom_fields', { type: 'object' });
  }

  public static updateProjectSchema(): ValidationSchema {
    return new ValidationSchema()
      .addRule('name', { type: 'string' })
      .addRule('name', { type: 'min', value: 1 })
      .addRule('customer_id', { type: 'string' })
      .addRule('billing_type', { type: 'enum', value: ['1', '2', '3'] })
      .addRule('start_date', { type: 'date' })
      .addRule('status', { type: 'enum', value: ['1', '2', '3', '4', '5'] })
      .addRule('deadline', { type: 'date' })
      .addRule('project_cost', { type: 'string' })
      .addRule('estimated_hours', { type: 'string' })
      .addRule('project_rate_per_hour', { type: 'string' })
      .addRule('members', { type: 'array' })
      .addRule('tags', { type: 'string' })
      .addRule('description', { type: 'string' })
      .addRule('send_project_created_email', { type: 'enum', value: ['0', '1'] })
      .addRule('custom_fields', { type: 'object' });
  }

  public static updateTaskSchema(): ValidationSchema {
    return new ValidationSchema()
      .addRule('name', { type: 'string' })
      .addRule('name', { type: 'min', value: 1 })
      .addRule('description', { type: 'string' })
      .addRule('status', { type: 'enum', value: ['1', '2', '3', '4', '5'] })
      .addRule('priority', { type: 'enum', value: ['1', '2', '3', '4'] })
      .addRule('startdate', { type: 'date' })
      .addRule('duedate', { type: 'date' })
      .addRule('assignees', { type: 'array' })
      .addRule('followers', { type: 'array' })
      .addRule('milestone_id', { type: 'string' })
      .addRule('is_public', { type: 'enum', value: ['0', '1'] })
      .addRule('billable', { type: 'enum', value: ['0', '1'] })
      .addRule('hourly_rate', { type: 'string' })
      .addRule('tags', { type: 'string' })
      .addRule('visible_to_customer', { type: 'enum', value: ['0', '1'] })
      .addRule('custom_fields', { type: 'object' });
  }
}