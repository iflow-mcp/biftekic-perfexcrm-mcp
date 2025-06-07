# Update Contact Information

This endpoint allows you to update an existing contact in the Perfex CRM system.

## Endpoint

```
PUT yourdomain.com/api/contacts/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Number | Mandatory Customer Contact id |
| firstname | String | Mandatory First Name |
| lastname | String | Mandatory Last Name |
| email | String | Mandatory E-mail |
| title | String | Optional Position |
| phonenumber | String | Optional Phone Number |
| direction | String | Optional Direction (rtl or ltr)<br>Default value: rtl |
| password | String | Optional password (only required if you pass send_set_password_email parameter) |
| is_primary | String | Optional Primary Contact (set on or don't pass it)<br>Default value: on |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Contact Updated Successfully"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (true) |
| message | String | Success message |

## Error Response

**Status Code:** 409 Conflict

```json
{
  "status": false,
  "error": {
    "email": "This Email is already exists"
  },
  "message": "This Email is already exists"
}
```

**Status Code:** 404 Not Found

```json
{
  "status": false,
  "message": "Contact not found"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| error | Object | Error details (if applicable) |
| message | String | Error message |

## Example

### Request

```bash
curl -X PUT \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  -F "firstname=John" \
  -F "lastname=Smith" \
  -F "email=john.smith@example.com" \
  -F "title=Marketing Manager" \
  -F "phonenumber=+1234567890" \
  https://yourdomain.com/api/contacts/123
```

### Response

```json
{
  "status": true,
  "message": "Contact Updated Successfully"
}
```

## Notes

- All mandatory fields must be provided in the request
- The contact ID must correspond to an existing contact in the system
- Email address must be unique for each contact
- If is_primary is set to "on", this contact will be marked as the primary contact for the customer
- If you're updating the email address, ensure it doesn't conflict with an existing contact's email

