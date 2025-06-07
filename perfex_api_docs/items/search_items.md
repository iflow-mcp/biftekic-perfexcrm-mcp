# Search Invoice Item's Information

This endpoint allows you to search for invoice items using keywords.

## Endpoint

```
GET yourdomain.com/api/items/search/:keysearch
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
  "rate": "100.00",
  "id": "1",
  "name": "(100.00) JBL Soundbar",
  "subtext": "The JBL Cinema SB110 is a hassle-free soundbar..."
}
```

| Field | Type | Description |
|-------|------|-------------|
| rate | String | Price/rate of the item |
| id | String | Unique identifier for the item |
| name | String | Name of the item with price |
| subtext | String | Description or additional information about the item |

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
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/items/search/soundbar
```

### Response

```json
{
  "rate": "100.00",
  "id": "1",
  "name": "(100.00) JBL Soundbar",
  "subtext": "The JBL Cinema SB110 is a hassle-free soundbar..."
}
```

## Notes

- The search is performed on item names and descriptions
- The response includes a simplified version of the item information
- For detailed item information, use the [Request Invoice Item's Information](./request_item.md) endpoint with the returned ID

