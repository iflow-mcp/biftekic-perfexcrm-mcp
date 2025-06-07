# Request Contract Information

This endpoint allows you to retrieve information about a specific contract from the Perfex CRM system.

## Endpoint

```
GET yourdomain.com/api/contracts/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | ID of the contract to retrieve |

## Success Response

**Status Code:** 200 OK

```json
{
  "id": "1",
  "content": "",
  "description": "Lorem Ipsum is simply dummy text of the printing and typesetting industry",
  "subject": "New Contract",
  "client": "9",
  "datestart": "2022-11-21",
  "dateend": "2027-11-21",
  "contract_type": "1",
  "addedfrom": "1",
  "dateadded": "2022-11-21 10:21:30",
  "isexpirynotified": "0",
  "contract_value": "0.00",
  "trash": "0",
  "not_visible_to_client": "0",
  "hash": "a1b2c3d4e5f6g7h8i9j0",
  "signed": "0",
  "signature": null,
  "acceptance_firstname": null,
  "acceptance_lastname": null,
  "acceptance_email": null,
  "acceptance_date": null,
  "acceptance_ip": null,
  "short_link": null
}
```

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
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/contracts/1
```

### Response

```json
{
  "id": "1",
  "content": "",
  "description": "Lorem Ipsum is simply dummy text of the printing and typesetting industry",
  "subject": "New Contract",
  "client": "9",
  "datestart": "2022-11-21",
  "dateend": "2027-11-21",
  "contract_type": "1",
  "addedfrom": "1",
  "dateadded": "2022-11-21 10:21:30",
  "isexpirynotified": "0",
  "contract_value": "0.00",
  "trash": "0",
  "not_visible_to_client": "0",
  "hash": "a1b2c3d4e5f6g7h8i9j0",
  "signed": "0",
  "signature": null,
  "acceptance_firstname": null,
  "acceptance_lastname": null,
  "acceptance_email": null,
  "acceptance_date": null,
  "acceptance_ip": null,
  "short_link": null
}
```

## Notes

- The contract ID must correspond to an existing contract in the system
- The response includes detailed information about the contract, including client ID, dates, and signature status
- If the contract has been signed, the signature information will be included in the response
- The `hash` field is a unique identifier for the contract that can be used for public access links

