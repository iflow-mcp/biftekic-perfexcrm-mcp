# Add New Timesheet

This endpoint allows you to create a new timesheet entry in the Perfex CRM system.

## Endpoint

```
POST yourdomain.com/api/timesheets/
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| task_id | Number | Task ID related to the timesheet |
| start_time | String | Start time in HH:MM:SS format |
| end_time | String | End time in HH:MM:SS format |
| staff_id | Number | Staff ID who is logging time |
| hourly_rate | Number | Hourly rate (e.g., 5.00) |
| note | String | Notes related to the timesheet |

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
  "message": "Data not Added"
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
  -F "task_id=123" \
  -F "start_time=09:00:00" \
  -F "end_time=17:00:00" \
  -F "staff_id=5" \
  -F "hourly_rate=25.00" \
  -F "note=Worked on project documentation" \
  https://yourdomain.com/api/timesheets/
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
- The task_id must correspond to an existing task in the system
- The staff_id must correspond to an existing staff member in the system
- The time format must be HH:MM:SS (24-hour format)

