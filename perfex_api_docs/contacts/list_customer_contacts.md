# List all Contacts of a Customer

This endpoint allows you to retrieve all contacts associated with a specific customer in the Perfex CRM system.

## Endpoint

```
GET yourdomain.com/api/contacts/:customer_id/:contact_id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| customer_id | Number | Unique Customer ID |
| contact_id | Number | (Optional) Specific contact ID to retrieve. If not provided, all contacts for the customer will be returned |

## Success Response

**Status Code:** 200 OK

```json
{
  "id": "6",
  "userid": "1",
  "company": "xyz",
  "vat": "",
  "phonenumber": "123456789",
  "country": "102",
  "city": "New York",
  "zip": "10001",
  "state": "NY",
  "address": "123 Main St",
  "website": "https://example.com",
  "datecreated": "2023-01-15 09:30:00",
  "active": "1",
  "leadid": null,
  "billing_street": "123 Main St",
  "billing_city": "New York",
  "billing_state": "NY",
  "billing_zip": "10001",
  "billing_country": "102",
  "shipping_street": "123 Main St",
  "shipping_city": "New York",
  "shipping_state": "NY",
  "shipping_zip": "10001",
  "shipping_country": "102",
  "longitude": null,
  "latitude": null
}
```

## Error Response

**Status Code:** 404 Not Found

```json
{
  "status": false,
  "message": "No data were found"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| message | String | Error message |

## Example

### Request

```bash
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/contacts/1
```

### Response

```json
[
  {
    "id": "6",
    "userid": "1",
    "company": "xyz",
    "vat": "",
    "phonenumber": "123456789",
    "country": "102",
    "city": "New York",
    "zip": "10001",
    "state": "NY",
    "address": "123 Main St",
    "website": "https://example.com",
    "datecreated": "2023-01-15 09:30:00",
    "active": "1"
  },
  {
    "id": "7",
    "userid": "1",
    "company": "abc",
    "vat": "",
    "phonenumber": "987654321",
    "country": "102",
    "city": "Los Angeles",
    "zip": "90001",
    "state": "CA",
    "address": "456 Oak St",
    "website": "https://example2.com",
    "datecreated": "2023-02-20 14:45:00",
    "active": "1"
  }
]
```

## Notes

- The customer_id must correspond to an existing customer in the system
- If contact_id is provided, only that specific contact will be returned
- If no contacts are found for the customer, an error response will be returned
- The response includes detailed information about each contact

