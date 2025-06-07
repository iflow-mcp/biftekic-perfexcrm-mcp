# Request Invoice Item's Information

This endpoint allows you to retrieve detailed information about a specific invoice item by its ID.

## Endpoint

```
GET yourdomain.com/api/items/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | The ID of the invoice item to retrieve |

## Success Response

**Status Code:** 200 OK

```json
{
  "itemid": "1",
  "rate": "100.00",
  "taxrate": "5.00",
  "taxid": "1",
  "taxname": "PAYPAL",
  "taxrate_2": "9.00",
  "taxid_2": "2",
  "taxname_2": "CGST",
  "description": "JBL Soundbar",
  "long_description": "The JBL Cinema SB110 is a hassle-free soundbar",
  "group_id": "0",
  "group_name": null,
  "unit": ""
}
```

| Field | Type | Description |
|-------|------|-------------|
| itemid | String | Unique identifier for the item |
| rate | String | Price/rate of the item |
| taxrate | String | Primary tax rate percentage |
| taxid | String | Primary tax ID |
| taxname | String | Primary tax name |
| taxrate_2 | String | Secondary tax rate percentage |
| taxid_2 | String | Secondary tax ID |
| taxname_2 | String | Secondary tax name |
| description | String | Short description of the item |
| long_description | String | Detailed description of the item |
| group_id | String | Item group ID |
| group_name | String/null | Item group name |
| unit | String | Unit of measurement |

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
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/items/1
```

### Response

```json
{
  "itemid": "1",
  "rate": "100.00",
  "taxrate": "5.00",
  "taxid": "1",
  "taxname": "PAYPAL",
  "taxrate_2": "9.00",
  "taxid_2": "2",
  "taxname_2": "CGST",
  "description": "JBL Soundbar",
  "long_description": "The JBL Cinema SB110 is a hassle-free soundbar",
  "group_id": "0",
  "group_name": null,
  "unit": ""
}
```

