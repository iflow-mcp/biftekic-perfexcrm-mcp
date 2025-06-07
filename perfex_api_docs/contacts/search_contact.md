# Search Contact Information

This endpoint allows you to search for contacts in the Perfex CRM system using keywords.

## Endpoint

```
GET yourdomain.com/api/contacts/search/:keysearch
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| keysearch | String | Search keywords |

## Success Response

**Status Code:** 200 OK

```json
{
  "id": "8",
  "userid": "1",
  "is_primary": "0",
  "firstname": "Chirag",
  "lastname": "Jagani",
  "email": "useremail@gmail.com",
  "phonenumber": "",
  "title": null,
  "datecreated": "2020-05-19 20:07:49",
  "password": "$2a$08$6DLJFalqvJGVymCvW2ppNe9HO65YUP04yztP",
  "new_pass_key": null,
  "new_pass_key_requested": null,
  "email_verified_at": "2020-08-28 21:36:06",
  "email_verification_key": null,
  "email_verification_sent_at": null,
  "last_ip": null,
  "last_login": null,
  "last_password_change": null,
  "active": "1",
  "profile_image": null,
  "direction": null,
  "invoice_emails": "0",
  "estimate_emails": "0",
  "credit_note_emails": "0",
  "contract_emails": "0",
  "task_emails": "0",
  "project_emails": "0",
  "ticket_emails": "0",
  "company": "trueline",
  "vat": "",
  "country": "0"
}
```

## Error Response

**Status Code:** 404 Not Found

```json
{
  "status": false,
  "message": "No data were found"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| message | String | Error message |

## Example

### Request

```bash
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/contacts/search/chirag
```

### Response

```json
{
  "id": "8",
  "userid": "1",
  "is_primary": "0",
  "firstname": "Chirag",
  "lastname": "Jagani",
  "email": "useremail@gmail.com",
  "phonenumber": "",
  "title": null,
  "datecreated": "2020-05-19 20:07:49",
  "active": "1",
  "company": "trueline",
  "vat": "",
  "country": "0"
}
```

## Notes

- The search is performed on contact names, email addresses, and other contact information
- The response includes detailed information about the matching contact(s)
- If multiple contacts match the search criteria, all matching contacts will be returned
- If no contacts match the search criteria, an error response will be returned
- For security reasons, the password field in the response is hashed

