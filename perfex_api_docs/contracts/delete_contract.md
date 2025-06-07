# Delete Contract

This endpoint allows you to delete a specific contract from the Perfex CRM system.

## Endpoint

```
DELETE yourdomain.com/api/contracts/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | ID of the contract to delete |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Contract Deleted Successfully"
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
curl -X DELETE \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  https://yourdomain.com/api/contracts/123
```

### Response

```json
{
  "status": true,
  "message": "Contract Deleted Successfully"
}
```

## Notes

- The contract ID must correspond to an existing contract in the system
- Once deleted, a contract cannot be recovered
- Only users with appropriate permissions can delete contracts
- Any files associated with the contract may also be deleted

