# Request all Subscriptions

This endpoint allows you to retrieve a list of all subscriptions in the Perfex CRM system.

## Endpoint

```
GET yourdomain.com/api/subscriptions/
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Success Response

**Status Code:** 200 OK

```json
[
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
    "stripe_subscription_id": "subscription_ABC",
    "tax_id_2": "12",
    "stripe_subscription_id": "sub_123456789",
    "next_billing_cycle": "1643808000",
    "ends_at": "1646486400",
    "status": "active",
    "quantity": "5",
    "project_id": "789",
    "hash": "a1b2c3",
    "created": "2024-01-31 12:34:56",
    "created_from": "1",
    "date_subscribed": "2024-01-31 10:00:00",
    "in_test_environment": "1",
    "last_sent_at": "2024-01-31 14:45:00"
  }
]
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
| tax_id_2 | int | Second tax ID |
| next_billing_cycle | bigint | Next billing cycle timestamp |
| ends_at | bigint | Subscription end timestamp |
| status | varchar | Subscription status (e.g., "active") |
| quantity | int | Quantity |
| project_id | int | Associated project ID |
| hash | varchar | Unique hash identifier |
| created | datetime | Creation timestamp |
| created_from | int | User ID who created the subscription |
| date_subscribed | datetime | Date when subscription was activated |
| in_test_environment | int | Whether in test environment (1 or 0) |
| last_sent_at | datetime | Last sent timestamp |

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
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://yourdomain.com/api/subscriptions/
```

### Response

```json
[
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
    "stripe_subscription_id": "sub_123456789",
    "tax_id_2": "12",
    "next_billing_cycle": "1643808000",
    "ends_at": "1646486400",
    "status": "active",
    "quantity": "5",
    "project_id": "789",
    "hash": "a1b2c3",
    "created": "2024-01-31 12:34:56",
    "created_from": "1",
    "date_subscribed": "2024-01-31 10:00:00",
    "in_test_environment": "1",
    "last_sent_at": "2024-01-31 14:45:00"
  }
]
```

## Notes

- The response is an array of subscription objects
- If there are no subscriptions, an empty array will be returned
- The endpoint returns all subscriptions without pagination

