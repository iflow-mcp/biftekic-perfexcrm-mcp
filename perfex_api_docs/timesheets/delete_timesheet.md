# Delete a Timesheet

This endpoint allows you to delete a specific timesheet entry from the Perfex CRM system.

## Endpoint

```
DELETE yourdomain.com/api/timesheets/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | ID of the timesheet to delete |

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
  https://yourdomain.com/api/timesheets/123
```

### Response

```json
{
  "status": true,
  "message": "Delete Successful."
}
```

## Notes

- The timesheet ID must correspond to an existing timesheet entry in the system
- Once deleted, a timesheet entry cannot be recovered
- Only users with appropriate permissions can delete timesheet entries

