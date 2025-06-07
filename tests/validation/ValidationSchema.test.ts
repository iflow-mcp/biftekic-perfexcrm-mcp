import { ValidationSchema, CommonValidationSchemas } from '../../src/validation/ValidationSchema';

describe('ValidationSchema', () => {
  describe('Basic Validation Rules', () => {
    it('should validate required fields', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'required' });

      const result1 = schema.validate({ name: 'John' });
      expect(result1.isValid).toBe(true);
      expect(result1.errors).toHaveLength(0);

      const result2 = schema.validate({});
      expect(result2.isValid).toBe(false);
      expect(result2.errors).toHaveLength(1);
      expect(result2.errors[0].field).toBe('name');
      expect(result2.errors[0].message).toContain('required');
    });

    it('should validate string types', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'string' });

      const result1 = schema.validate({ name: 'John' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ name: 123 });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('must be a string');
    });

    it('should validate number types', () => {
      const schema = new ValidationSchema()
        .addRule('age', { type: 'number' });

      const result1 = schema.validate({ age: 25 });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ age: '25' });
      expect(result2.isValid).toBe(true); // String numbers are valid

      const result3 = schema.validate({ age: 'abc' });
      expect(result3.isValid).toBe(false);
      expect(result3.errors[0].message).toContain('must be a number');
    });

    it('should validate email format', () => {
      const schema = new ValidationSchema()
        .addRule('email', { type: 'email' });

      const result1 = schema.validate({ email: 'test@example.com' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ email: 'invalid-email' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('valid email');
    });

    it('should validate date format', () => {
      const schema = new ValidationSchema()
        .addRule('date', { type: 'date' });

      const result1 = schema.validate({ date: '2024-01-01' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ date: '2024-13-01' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('valid date');

      const result3 = schema.validate({ date: 'invalid-date' });
      expect(result3.isValid).toBe(false);
    });

    it('should validate enum values', () => {
      const schema = new ValidationSchema()
        .addRule('status', { type: 'enum', value: ['active', 'inactive', 'pending'] });

      const result1 = schema.validate({ status: 'active' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ status: 'unknown' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('must be one of');
    });

    it('should validate array types', () => {
      const schema = new ValidationSchema()
        .addRule('items', { type: 'array' });

      const result1 = schema.validate({ items: [1, 2, 3] });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ items: 'not-array' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('must be an array');
    });

    it('should validate object types', () => {
      const schema = new ValidationSchema()
        .addRule('config', { type: 'object' });

      const result1 = schema.validate({ config: { key: 'value' } });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ config: 'not-object' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('must be an object');
    });

    it('should validate minimum values', () => {
      const schema = new ValidationSchema()
        .addRule('age', { type: 'min', value: 18 })
        .addRule('name', { type: 'min', value: 3 });

      const result1 = schema.validate({ age: 25, name: 'John' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ age: 15, name: 'Jo' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors).toHaveLength(2);
    });

    it('should validate maximum values', () => {
      const schema = new ValidationSchema()
        .addRule('age', { type: 'max', value: 100 })
        .addRule('name', { type: 'max', value: 50 });

      const result1 = schema.validate({ age: 75, name: 'John' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ age: 150, name: 'A'.repeat(51) });
      expect(result2.isValid).toBe(false);
      expect(result2.errors).toHaveLength(2);
    });

    it('should validate patterns', () => {
      const schema = new ValidationSchema()
        .addRule('phone', { type: 'pattern', value: '^\\+?[0-9]{10,15}$' });

      const result1 = schema.validate({ phone: '+1234567890' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ phone: 'invalid-phone' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('does not match');
    });
  });

  describe('Multiple Rules', () => {
    it('should apply multiple rules to the same field', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'required' })
        .addRule('name', { type: 'string' })
        .addRule('name', { type: 'min', value: 2 })
        .addRule('name', { type: 'max', value: 50 });

      const result1 = schema.validate({ name: 'John' });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({ name: 'J' });
      expect(result2.isValid).toBe(false);
      expect(result2.errors[0].message).toContain('at least 2');

      const result3 = schema.validate({});
      expect(result3.isValid).toBe(false);
      expect(result3.errors[0].message).toContain('required');
    });

    it('should collect all validation errors', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'required' })
        .addRule('email', { type: 'required' })
        .addRule('email', { type: 'email' })
        .addRule('age', { type: 'number' });

      const result = schema.validate({
        email: 'invalid-email',
        age: 'not-a-number'
      });

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(3);
      expect(result.errors.map(e => e.field)).toContain('name');
      expect(result.errors.map(e => e.field)).toContain('email');
      expect(result.errors.map(e => e.field)).toContain('age');
    });
  });

  describe('Optional Fields', () => {
    it('should not validate undefined optional fields', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'string' })
        .addRule('email', { type: 'email' });

      const result = schema.validate({});
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate provided optional fields', () => {
      const schema = new ValidationSchema()
        .addRule('email', { type: 'email' });

      const result = schema.validate({ email: 'invalid' });
      expect(result.isValid).toBe(false);
      expect(result.errors[0].field).toBe('email');
    });
  });

  describe('Custom Error Messages', () => {
    it('should use custom error messages', () => {
      const schema = new ValidationSchema()
        .addRule('name', { type: 'required', message: 'Name is mandatory' })
        .addRule('email', { type: 'email', message: 'Please enter a valid email' });

      const result = schema.validate({
        email: 'invalid'
      });

      expect(result.errors[0].message).toBe('Name is mandatory');
      expect(result.errors[1].message).toBe('Please enter a valid email');
    });
  });
});

describe('CommonValidationSchemas', () => {
  describe('Customer Schema', () => {
    it('should validate customer creation', () => {
      const schema = CommonValidationSchemas.createCustomerSchema();
      
      const result1 = schema.validate({
        company: 'Test Company',
        email: 'test@company.com'
      });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({
        email: 'invalid-email'
      });
      expect(result2.isValid).toBe(false);
      expect(result2.errors.some(e => e.field === 'company')).toBe(true);
      expect(result2.errors.some(e => e.field === 'email')).toBe(true);
    });

    it('should validate customer update', () => {
      const schema = CommonValidationSchemas.updateCustomerSchema();
      
      const result = schema.validate({
        email: 'updated@company.com',
        company: 'Updated Company'
      });
      expect(result.isValid).toBe(true);
    });
  });

  describe('Project Schema', () => {
    it('should validate project creation', () => {
      const schema = CommonValidationSchemas.createProjectSchema();
      
      const result1 = schema.validate({
        name: 'Test Project',
        customer_id: '1',
        billing_type: '1',
        start_date: '2024-01-01',
        status: '2'
      });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({
        name: 'Test Project',
        billing_type: '5', // Invalid billing type
        start_date: 'invalid-date',
        status: '2'
      });
      expect(result2.isValid).toBe(false);
      expect(result2.errors.some(e => e.field === 'customer_id')).toBe(true);
      expect(result2.errors.some(e => e.field === 'billing_type')).toBe(true);
      expect(result2.errors.some(e => e.field === 'start_date')).toBe(true);
    });

    it('should validate project update', () => {
      const schema = CommonValidationSchemas.updateProjectSchema();
      
      const result = schema.validate({
        name: 'Updated Project',
        status: '3'
      });
      expect(result.isValid).toBe(true);
    });
  });

  describe('Task Schema', () => {
    it('should validate task creation', () => {
      const schema = CommonValidationSchemas.createTaskSchema();
      
      const result1 = schema.validate({
        name: 'Test Task',
        rel_id: '1',
        rel_type: 'project',
        priority: '2'
      });
      expect(result1.isValid).toBe(true);

      const result2 = schema.validate({
        name: 'Test Task',
        rel_type: 'invalid-type', // Invalid rel_type
        priority: '5' // Invalid priority
      });
      expect(result2.isValid).toBe(false);
      expect(result2.errors.some(e => e.field === 'rel_id')).toBe(true);
      expect(result2.errors.some(e => e.field === 'rel_type')).toBe(true);
      expect(result2.errors.some(e => e.field === 'priority')).toBe(true);
    });

    it('should validate task update', () => {
      const schema = CommonValidationSchemas.updateTaskSchema();
      
      const result = schema.validate({
        name: 'Updated Task',
        status: '3',
        priority: '4'
      });
      expect(result.isValid).toBe(true);
    });
  });
});