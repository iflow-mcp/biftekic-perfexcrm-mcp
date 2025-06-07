# Delete Contact

This endpoint allows you to delete a specific contact from the Perfex CRM system.

## Endpoint

```
DELETE yourdomain.com/api/delete/contacts/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | ID of the contact to delete |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Contact Deleted Successfully"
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
  "message": "Contact Delete Failed"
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
  https://yourdomain.com/api/delete/contacts/123
```

### Response

```json
{
  "status": true,
  "message": "Contact Deleted Successfully"
}
```

## Notes

- The contact ID must correspond to an existing contact in the system
- Once deleted, a contact cannot be recovered
- Only users with appropriate permissions can delete contacts
- Primary contacts may require additional steps before deletion
- Deleting a contact will also remove all associated data for that contact

