# Add New Contract

This endpoint allows you to create a new contract in the Perfex CRM system.

## Endpoint

```
POST yourdomain.com/api/contracts
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| subject | String | Mandatory. Contract subject |
| datestart | Date | Mandatory. Contract start date |
| client | Number | Mandatory. Customer ID |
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
  "message": "Contract Added Successfully"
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
  "message": "Contract ID Exists"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| message | String | Error message |

## Example

### Request

```bash
curl -X POST \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  -F "subject=Website Development Agreement" \
  -F "datestart=2023-06-01" \
  -F "client=3" \
  -F "dateend=2023-12-31" \
  -F "contract_type=1" \
  -F "contract_value=5000" \
  -F "description=Agreement for website development services" \
  -F "content=<p>This contract outlines the terms and conditions for website development services...</p>" \
  https://yourdomain.com/api/contracts
```

### Response

```json
{
  "status": true,
  "message": "Contract Added Successfully"
}
```

## Notes

- All mandatory fields must be provided in the request
- The client ID must correspond to an existing customer in the system
- The date format must be YYYY-MM-DD
- The contract_type must correspond to an existing contract type in the system
- The content field can contain HTML for rich text formatting

