# Delete a Calendar Event

This endpoint allows you to delete a specific calendar event from the Perfex CRM system.

## Endpoint

```
DELETE yourdomain.com/api/calendar/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | ID of the calendar event to delete |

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
  https://yourdomain.com/api/calendar/123
```

### Response

```json
{
  "status": true,
  "message": "Delete Successful."
}
```

## Notes

- The calendar event ID must correspond to an existing event in the system
- Once deleted, a calendar event cannot be recovered
- Only users with appropriate permissions can delete calendar events
- Users can only delete their own events unless they have admin privileges

