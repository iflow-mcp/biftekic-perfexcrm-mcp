# Contact Tools Documentation

The Contact Tools provide comprehensive management capabilities for customer contacts in PerfexCRM. These tools allow you to manage contact information, permissions, and relationships within the customer context.

## Overview

Contact management is essential for maintaining relationships with multiple stakeholders within customer organizations. These tools provide:

- Complete contact lifecycle management
- Permission and role management
- Cross-customer contact search
- Contact validation and verification

---

## Available Tools (7 total)

### 1. `perfex_list_contacts`

**Description**: Retrieve all contacts for a specific customer with filtering and pagination support.

**Parameters**:
- `customer_id` (required): The customer ID to list contacts for
- `limit` (optional): Number of contacts to return (default: 50)
- `offset` (optional): Number of contacts to skip (default: 0)
- `active` (optional): Filter by active status (true/false)

**Example Usage**:
```
"List all contacts for customer ID 123"
"Show the first 10 contacts for customer ID 456"
"List all active contacts for customer TechCorp"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "customer_id": "123",
      "firstname": "John",
      "lastname": "Smith",
      "email": "john.smith@techcorp.com",
      "phonenumber": "+1-555-0123",
      "title": "CTO",
      "active": "1",
      "is_primary": "1",
      "permissions": ["projects", "invoices", "contracts"]
    }
  ],
  "total": 5,
  "limit": 50,
  "offset": 0
}
```

---

### 2. `perfex_get_contact`

**Description**: Retrieve detailed information for a specific contact.

**Parameters**:
- `customer_id` (required): The customer ID
- `contact_id` (required): The contact ID to retrieve

**Example Usage**:
```
"Get contact ID 789 for customer ID 123"
"Show me details for John Smith's contact record"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "id": "789",
    "customer_id": "123",
    "firstname": "John",
    "lastname": "Smith",
    "email": "john.smith@techcorp.com",
    "phonenumber": "+1-555-0123",
    "title": "Chief Technology Officer",
    "active": "1",
    "is_primary": "1",
    "password": "******",
    "last_login": "2024-01-15 14:30:00",
    "permissions": [
      "projects",
      "invoices", 
      "contracts",
      "estimates",
      "support"
    ],
    "profile_image": null,
    "direction": "ltr",
    "invoice_emails": "1",
    "estimate_emails": "1",
    "credit_note_emails": "1",
    "contract_emails": "1",
    "task_emails": "1",
    "project_emails": "1"
  }
}
```

---

### 3. `perfex_create_contact`

**Description**: Create a new contact for a customer with role and permission assignment.

**Parameters**:
- `customer_id` (required): The customer ID to create the contact for
- `firstname` (required): Contact's first name
- `lastname` (required): Contact's last name
- `email` (required): Contact's email address
- `title` (optional): Contact's job title
- `phonenumber` (optional): Contact's phone number
- `password` (optional): Contact login password
- `permissions` (optional): Array of permissions to grant
- `is_primary` (optional): Whether this is the primary contact (0 or 1)
- `active` (optional): Whether the contact is active (default: 1)

**Example Usage**:
```
"Create a new contact for customer ID 123: Jane Doe, jane.doe@techcorp.com, title Project Manager"
"Add contact Sarah Wilson with email sarah@company.com and admin permissions to customer ID 456"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "contact_id": "890",
    "customer_id": "123",
    "firstname": "Jane",
    "lastname": "Doe",
    "email": "jane.doe@techcorp.com",
    "title": "Project Manager",
    "active": "1",
    "is_primary": "0",
    "permissions": ["projects", "tasks"]
  },
  "message": "Contact created successfully"
}
```

---

### 4. `perfex_update_contact`

**Description**: Update an existing contact's information, permissions, or status.

**Parameters**:
- `customer_id` (required): The customer ID
- `contact_id` (required): The contact ID to update
- `firstname` (optional): Updated first name
- `lastname` (optional): Updated last name
- `email` (optional): Updated email address
- `title` (optional): Updated job title
- `phonenumber` (optional): Updated phone number
- `permissions` (optional): Updated permissions array
- `active` (optional): Updated active status
- `is_primary` (optional): Updated primary contact status

**Example Usage**:
```
"Update contact ID 789 for customer ID 123 with new title 'Senior Developer'"
"Change the email for contact John Smith to john.smith.new@techcorp.com"
"Add invoices permission to contact ID 456"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "contact_id": "789",
    "customer_id": "123", 
    "updated_fields": {
      "title": "Senior Developer",
      "permissions": ["projects", "invoices", "contracts", "tasks"]
    }
  },
  "message": "Contact updated successfully"
}
```

---

### 5. `perfex_delete_contact`

**Description**: Delete a contact with relationship safety checks.

**Parameters**:
- `customer_id` (required): The customer ID
- `contact_id` (required): The contact ID to delete

**Example Usage**:
```
"Delete contact ID 789 for customer ID 123"
"Remove Jane Doe's contact record"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "contact_id": "789",
    "customer_id": "123",
    "deleted": true
  },
  "message": "Contact deleted successfully"
}
```

---

### 6. `perfex_search_contacts`

**Description**: Search for contacts across all customers using keywords.

**Parameters**:
- `search` (required): Search keyword or phrase
- `limit` (optional): Maximum number of results (default: 50)
- `customer_id` (optional): Limit search to specific customer

**Example Usage**:
```
"Search for contacts with 'manager' in their title"
"Find all contacts with email containing 'techcorp'"
"Search for contact named John"
```

**Response Structure**:
```json
{
  "success": true,
  "data": [
    {
      "id": "123",
      "customer_id": "456",
      "customer_company": "TechCorp Solutions",
      "firstname": "John",
      "lastname": "Manager",
      "email": "john.manager@techcorp.com",
      "title": "Project Manager",
      "phonenumber": "+1-555-0123",
      "active": "1",
      "relevance_score": 0.95
    }
  ],
  "total_matches": 12,
  "search_term": "manager"
}
```

---

### 7. `perfex_list_contact_permissions`

**Description**: Retrieve all available contact permissions in the PerfexCRM system.

**Parameters**: None

**Example Usage**:
```
"List all available contact permissions"
"What permissions can be assigned to contacts?"
```

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "permissions": [
      {
        "id": "1",
        "name": "invoices",
        "label": "Invoices"
      },
      {
        "id": "2", 
        "name": "estimates",
        "label": "Estimates"
      },
      {
        "id": "3",
        "name": "contracts",
        "label": "Contracts"
      },
      {
        "id": "4",
        "name": "proposals", 
        "label": "Proposals"
      },
      {
        "id": "5",
        "name": "support",
        "label": "Support"
      },
      {
        "id": "6",
        "name": "projects",
        "label": "Projects"
      }
    ]
  }
}
```

---

## Common Use Cases

### 1. **Contact Onboarding Workflow**
```
1. "List available contact permissions"
2. "Create a new contact for customer ID 123: Sarah Wilson, sarah@company.com, title Account Manager"
3. "Add projects and invoices permissions to the newly created contact"
4. "Set Sarah Wilson as the primary contact for customer ID 123"
```

### 2. **Contact Permission Management**
```
1. "List all contacts for customer TechCorp"
2. "Get details for contact John Smith"
3. "Add support and contracts permissions to contact ID 456"
4. "Update contact Jane Doe's title to Senior Project Manager"
```

### 3. **Contact Discovery and Search**
```
1. "Search for all contacts with manager in their title"
2. "Find contacts with email domain @techcorp.com"
3. "List all primary contacts across all customers"
```

### 4. **Contact Cleanup and Maintenance**
```
1. "List all inactive contacts"
2. "Search for contacts with missing email addresses"
3. "Delete test contact ID 999 for customer ID 123"
```

---

## Best Practices

### Permission Management
- **Principle of Least Privilege**: Only grant permissions that contacts actually need
- **Regular Audits**: Periodically review contact permissions using list and search functions
- **Primary Contact**: Ensure each customer has at least one primary contact
- **Role-Based Access**: Align permissions with job roles and responsibilities

### Data Quality
- **Complete Information**: Always provide firstname, lastname, and email when creating contacts
- **Valid Email Addresses**: Ensure email addresses are properly formatted and valid
- **Professional Titles**: Use clear, professional job titles for better organization
- **Phone Numbers**: Include country codes for international contacts

### Search Optimization
- **Use Specific Keywords**: More specific search terms return more relevant results
- **Customer Context**: Use customer_id parameter to limit search scope when possible
- **Regular Expressions**: The search supports partial matches across multiple fields

### Relationship Management
- **Dependency Checking**: Before deleting contacts, verify they're not referenced in other entities
- **Primary Contact Rules**: Ensure at least one primary contact exists per customer
- **Permission Inheritance**: Consider how contact permissions affect access to customer data

---

## Error Handling

### Common Errors

**Invalid Customer ID**
```json
{
  "success": false,
  "error": "Customer not found",
  "error_code": "CUSTOMER_NOT_FOUND",
  "details": "Customer with ID 999 does not exist"
}
```

**Duplicate Email Address**
```json
{
  "success": false,
  "error": "Email address already exists",
  "error_code": "DUPLICATE_EMAIL",
  "details": "A contact with email john@company.com already exists"
}
```

**Invalid Permission**
```json
{
  "success": false,
  "error": "Invalid permission",
  "error_code": "INVALID_PERMISSION",
  "details": "Permission 'invalid_perm' is not recognized"
}
```

**Primary Contact Constraint**
```json
{
  "success": false,
  "error": "Cannot delete primary contact",
  "error_code": "PRIMARY_CONTACT_DELETE",
  "details": "Cannot delete the only primary contact. Please designate another primary contact first."
}
```

---

## Integration Examples

### Customer Onboarding Process
```typescript
// 1. Create initial contact during customer setup
const primaryContact = await perfex_create_contact({
  customer_id: newCustomer.id,
  firstname: "John",
  lastname: "Doe", 
  email: "john@newcustomer.com",
  title: "CEO",
  is_primary: 1,
  permissions: ["invoices", "estimates", "contracts", "projects"]
});

// 2. Add additional team members
const projectManager = await perfex_create_contact({
  customer_id: newCustomer.id,
  firstname: "Jane",
  lastname: "Smith",
  email: "jane@newcustomer.com", 
  title: "Project Manager",
  permissions: ["projects", "tasks"]
});
```

### Permission Audit Workflow
```typescript
// 1. Get all contacts for review
const contacts = await perfex_list_contacts({
  customer_id: customerId
});

// 2. Review each contact's permissions
for (const contact of contacts.data) {
  const contactDetails = await perfex_get_contact({
    customer_id: customerId,
    contact_id: contact.id
  });
  
  // Analyze permissions and suggest changes
  console.log(`Contact: ${contact.firstname} ${contact.lastname}`);
  console.log(`Permissions: ${contactDetails.data.permissions.join(', ')}`);
}
```

### Contact Search and Discovery
```typescript
// Find all project managers across all customers
const projectManagers = await perfex_search_contacts({
  search: "project manager"
});

// Get detailed information for high-relevance matches
const detailedContacts = await Promise.all(
  projectManagers.data
    .filter(contact => contact.relevance_score > 0.8)
    .map(contact => perfex_get_contact({
      customer_id: contact.customer_id,
      contact_id: contact.id
    }))
);
```

---

This comprehensive contact management system provides all the tools needed for effective customer relationship management within PerfexCRM, ensuring proper access control and maintaining data integrity across all contact operations.