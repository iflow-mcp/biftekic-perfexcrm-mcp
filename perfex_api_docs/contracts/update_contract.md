# Update a Contract

This endpoint allows you to update an existing contract in the Perfex CRM system.

> **Note:** This documentation is based on the pattern of other update endpoints in the Perfex CRM API. The specific endpoint for updating contracts may vary. Please refer to the official Perfex CRM API documentation for the most accurate information.

## Endpoint

```
PUT yourdomain.com/api/contracts/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Number | Mandatory. Contract unique ID |
| subject | String | Optional. Contract subject |
| datestart | Date | Optional. Contract start date |
| client | Number | Optional. Customer ID |
| dateend | Date | Optional. Contract end date |
| contract_type | Number | Optional. Contract type |
| contract_value | Number | Optional. Contract value |
| description | String | Optional. Contract description |
| content | String | Optional. Contract content |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Contract Updated Successfully"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (true) |
| message | String | Success message |

## Error Response

**Status Code:** 404 Not Found

```json
{
  "status": false,
  "message": "Contract not found"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| message | String | Error message |

## Example

### Request

```bash
curl -X PUT \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  -F "subject=Updated Website Development Agreement" \
  -F "dateend=2024-12-31" \
  -F "contract_value=7500" \
  -F "description=Updated agreement for website development services" \
  https://yourdomain.com/api/contracts/123
```

### Response

```json
{
  "status": true,
  "message": "Contract Updated Successfully"
}
```

## Notes

- The contract ID must correspond to an existing contract in the system
- Only include the fields you want to update in the request
- The date format must be YYYY-MM-DD
- The contract_type must correspond to an existing contract type in the system
- The content field can contain HTML for rich text formatting

