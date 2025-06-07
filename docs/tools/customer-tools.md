# Customer Tools Documentation

Complete documentation for all customer management tools in the PerfexCRM MCP server.

## Tools Overview

| Tool | Description | Method | Endpoint |
|------|-------------|---------|----------|
| `perfex_list_customers` | Get all customers | GET | `/customers` |
| `perfex_get_customer` | Get customer by ID | GET | `/customers/{id}` |
| `perfex_create_customer` | Create new customer | POST | `/customers` |
| `perfex_search_customers` | Search customers | GET | `/customers/search/{keyword}` |
| `perfex_update_customer` | Update customer | PUT | `/customers/{id}` |
| `perfex_delete_customer` | Delete customer | DELETE | `/delete/customers/{id}` |

---

## perfex_list_customers

Retrieve all customers with optional pagination.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `limit` | number | No | Maximum number of customers to return (default: 100) |
| `offset` | number | No | Number of customers to skip (default: 0) |

### Example Usage

```
List all customers
```

```
List first 50 customers
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "userid": "1",
      "company": "Acme Corporation",
      "email": "contact@acme.com",
      "phone": "+1-555-0123",
      "address": "123 Business St",
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "country": "USA",
      "website": "https://acme.com",
      "vat": "US123456789",
      "datecreated": "2024-01-15 10:30:00"
    }
  ],
  "message": "Customers retrieved successfully"
}
```

---

## perfex_get_customer

Retrieve a specific customer by ID.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customer_id` | number | Yes | The ID of the customer to retrieve |

### Example Usage

```
Get customer with ID 123
```

### Response

```json
{
  "success": true,
  "data": {
    "userid": "123",
    "company": "Tech Solutions Inc",
    "email": "info@techsolutions.com",
    "phone": "+1-555-0124",
    "address": "456 Tech Ave",
    "city": "San Francisco",
    "state": "CA",
    "zip": "94105",
    "country": "USA",
    "website": "https://techsolutions.com",
    "vat": "US987654321",
    "datecreated": "2024-02-20 14:15:00"
  },
  "message": "Customer retrieved successfully"
}
```

---

## perfex_create_customer

Create a new customer record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `company` | string | Yes | Company name |
| `email` | string | No | Primary email address |
| `phone` | string | No | Phone number |
| `address` | string | No | Street address |
| `city` | string | No | City |
| `state` | string | No | State/Province |
| `zip` | string | No | ZIP/Postal code |
| `country` | string | No | Country |
| `website` | string | No | Website URL |
| `vat` | string | No | VAT number |
| `billing_street` | string | No | Billing street address |
| `billing_city` | string | No | Billing city |
| `billing_state` | string | No | Billing state |
| `billing_zip` | string | No | Billing ZIP code |
| `billing_country` | string | No | Billing country |
| `shipping_street` | string | No | Shipping street address |
| `shipping_city` | string | No | Shipping city |
| `shipping_state` | string | No | Shipping state |
| `shipping_zip` | string | No | Shipping ZIP code |
| `shipping_country` | string | No | Shipping country |

### Example Usage

```
Create a new customer named "Global Tech" with email "contact@globaltech.com" and phone "+1-555-0125"
```

### Request Example

```json
{
  "company": "Global Tech",
  "email": "contact@globaltech.com",
  "phone": "+1-555-0125",
  "address": "789 Innovation Blvd",
  "city": "Austin",
  "state": "TX",
  "zip": "73301",
  "country": "USA",
  "website": "https://globaltech.com"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "userid": "124",
    "company": "Global Tech",
    "email": "contact@globaltech.com",
    "phone": "+1-555-0125",
    "datecreated": "2024-06-06 12:00:00"
  },
  "message": "Customer created successfully"
}
```

---

## perfex_search_customers

Search customers by keyword across company name, email, and other fields.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | Yes | Search keyword |

### Example Usage

```
Search for customers containing "tech"
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "userid": "123",
      "company": "Tech Solutions Inc",
      "email": "info@techsolutions.com",
      "phone": "+1-555-0124"
    },
    {
      "userid": "124", 
      "company": "Global Tech",
      "email": "contact@globaltech.com",
      "phone": "+1-555-0125"
    }
  ],
  "message": "Search completed successfully"
}
```

---

## perfex_update_customer

Update an existing customer record.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customer_id` | number | Yes | The ID of the customer to update |
| `company` | string | No | Company name |
| `email` | string | No | Primary email address |
| `phone` | string | No | Phone number |
| `address` | string | No | Street address |
| `city` | string | No | City |
| `state` | string | No | State/Province |
| `zip` | string | No | ZIP/Postal code |
| `country` | string | No | Country |
| `website` | string | No | Website URL |
| `vat` | string | No | VAT number |

### Example Usage

```
Update customer 123 with new phone number "+1-555-9999"
```

### Request Example

```json
{
  "customer_id": 123,
  "phone": "+1-555-9999",
  "website": "https://newsolutions.com"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "userid": "123",
    "company": "Tech Solutions Inc",
    "phone": "+1-555-9999",
    "website": "https://newsolutions.com"
  },
  "message": "Customer updated successfully"
}
```

---

## perfex_delete_customer

Delete a customer record permanently.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `customer_id` | number | Yes | The ID of the customer to delete |

### Example Usage

```
Delete customer with ID 123
```

### Response

```json
{
  "success": true,
  "data": null,
  "message": "Customer deleted successfully"
}
```

## Error Handling

All customer tools handle common error scenarios:

### Authentication Errors
```json
{
  "success": false,
  "error": "Authentication failed",
  "details": "Invalid API token"
}
```

### Validation Errors
```json
{
  "success": false,
  "error": "Validation failed",
  "details": "Company name is required"
}
```

### Not Found Errors
```json
{
  "success": false,
  "error": "Customer not found",
  "details": "Customer with ID 999 does not exist"
}
```

### Network Errors
```json
{
  "success": false,
  "error": "Network error",
  "details": "Failed to connect to PerfexCRM server"
}
```