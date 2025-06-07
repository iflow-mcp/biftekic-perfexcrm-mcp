# Add New Contact

This endpoint allows you to create a new contact in the Perfex CRM system.

## Endpoint

```
POST yourdomain.com/api/contacts/
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| customer_id | Number | Mandatory Customer ID |
| firstname | String | Mandatory First Name |
| lastname | String | Mandatory Last Name |
| email | String | Mandatory E-mail |
| title | String | Optional Position |
| phonenumber | String | Optional Phone Number |
| direction | String | Optional Direction (rtl or ltr)<br>Default value: rtl |
| password | String | Optional password (only required if you pass send_set_password_email parameter) |
| is_primary | String | Optional Primary Contact (set on or don't pass it)<br>Default value: on |
| donotsendwelcomeemail | String | Optional Do Not Send Welcome Email (set on or don't pass it) |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Contact added successfully"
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
  "message": "Contact add fail"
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
  -F "customer_id=3" \
  -F "firstname=John" \
  -F "lastname=Doe" \
  -F "email=john.doe@example.com" \
  -F "title=Sales Manager" \
  -F "phonenumber=+1234567890" \
  -F "is_primary=on" \
  https://yourdomain.com/api/contacts/
```

### Response

```json
{
  "status": true,
  "message": "Contact added successfully"
}
```

## Notes

- All mandatory fields must be provided in the request
- The customer_id must correspond to an existing customer in the system
- Email address must be unique for each contact
- If is_primary is set to "on", this contact will be marked as the primary contact for the customer
- If donotsendwelcomeemail is set to "on", the system will not send a welcome email to the new contact

