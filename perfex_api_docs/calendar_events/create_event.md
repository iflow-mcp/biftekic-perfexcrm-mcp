# Create a new Calendar Event

This endpoint allows you to create a new calendar event in the Perfex CRM system.

## Endpoint

```
POST yourdomain.com/api/calendar/
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| title | String | Required event title |
| description | String | Optional event description |
| start | Date | Required event start date |
| reminder_before_type | String | Required value of reminder before type |
| reminder_before | Number | Required value of reminder before |
| color | String | Optional event color |
| userid | Number | Required user ID |
| isstartnotified | Number | Required isstartnotified status |
| public | Number | Required public status |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Data Added Successfully"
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
  "message": "Data Creation Failed"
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
  -F "title=Team Meeting" \
  -F "description=Weekly team sync-up meeting" \
  -F "start=2023-06-15" \
  -F "reminder_before_type=hour" \
  -F "reminder_before=1" \
  -F "color=#3498db" \
  -F "userid=1" \
  -F "isstartnotified=0" \
  -F "public=1" \
  https://yourdomain.com/api/calendar/
```

### Response

```json
{
  "status": true,
  "message": "Data Added Successfully"
}
```

## Notes

- All required fields must be provided in the request
- The userid must correspond to an existing user in the system
- The date format must be YYYY-MM-DD
- The color should be provided as a hex code (e.g., #3498db)
- Setting public to 1 makes the event visible to all users

