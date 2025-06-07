# Delete a Subscription

This endpoint allows you to delete a specific subscription from the Perfex CRM system.

## Endpoint

```
DELETE yourdomain.com/api/subscriptions/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | id | ID of the subscription to delete |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Delete Successful."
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
  "message": "Delete Fail."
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
  https://yourdomain.com/api/subscriptions/123
```

### Response

```json
{
  "status": true,
  "message": "Delete Successful."
}
```

## Notes

- The subscription ID must correspond to an existing subscription in the system
- Once deleted, a subscription cannot be recovered
- All associated data with the subscription will also be deleted

