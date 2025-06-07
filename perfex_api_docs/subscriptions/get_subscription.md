# Request Subscription Information

This endpoint allows you to retrieve detailed information about a specific subscription by its ID.

## Endpoint

```
GET yourdomain.com/api/subscriptions/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | Integer | The ID of the subscription to retrieve |

## Success Response

**Status Code:** 200 OK

```json
{
  "name": "New subscription",
  "description": "This is a detailed description of subscription",
  "description_in_item": "1",
  "clientid": "123",
  "date": "2024-01-31",
  "terms": "subscription payment is due",
  "currency": "4",
  "tax_id": "456",
  "stripe_tax_id_2": "tax-789",
  "stripe_plan_id": "subscription_ABC",
  "stripe_subscription_id": "subscription_ABC"
}
```

| Field | Type | Description |
|-------|------|-------------|
| name | varchar | Name of the subscription |
| description | text | Detailed description of the subscription |
| description_in_item | tinyint | Whether description is included in item (1 or 0) |
| clientid | int | Client ID associated with the subscription |
| date | date | Subscription start date |
| terms | text | Subscription terms |
| currency | int | Currency ID |
| tax_id | int | Tax ID |
| stripe_tax_id_2 | varchar | Stripe tax ID |
| stripe_plan_id | text | Stripe plan ID |
| stripe_subscription_id | text | Stripe subscription ID |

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
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/subscriptions/123
```

### Response

```json
{
  "name": "New subscription",
  "description": "This is a detailed description of subscription",
  "description_in_item": "1",
  "clientid": "123",
  "date": "2024-01-31",
  "terms": "subscription payment is due",
  "currency": "4",
  "tax_id": "456",
  "stripe_tax_id_2": "tax-789",
  "stripe_plan_id": "subscription_ABC",
  "stripe_subscription_id": "subscription_ABC"
}
```

## Notes

- The subscription ID must correspond to an existing subscription in the system
- The response includes all details of the subscription

