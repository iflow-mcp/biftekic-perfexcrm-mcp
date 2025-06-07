# Update a Subscription

This endpoint allows you to update an existing subscription in the Perfex CRM system.

## Endpoint

```
PUT yourdomain.com/api/subscriptions/:id
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | id | ID of the subscription to update |

Additional parameters that can be updated (same as in Add New Subscription):

| Field | Type | Description |
|-------|------|-------------|
| name | String | Subscription name |
| description | Text | Detailed description of the subscription |
| description_in_item | TinyInt | Indicates if the description is included in the item (1 or 0) |
| clientid | Int | Client ID |
| date | Date | Subscription start date (YYYY-MM-DD) |
| terms | Text | Subscription terms |
| currency | Int | Currency ID |
| tax_id | Int | Tax ID |
| stripe_tax_id_2 | Varchar | Stripe tax ID |
| stripe_plan_id | Text | Stripe plan ID |
| stripe_subscription_id | Text | Stripe Subscription ID |
| tax_id_2 | Int | Second tax ID |
| next_billing_cycle | BigInt | Next billing cycle timestamp |

## Success Response

**Status Code:** 200 OK

```json
{
  "status": true,
  "message": "Data Update Successful."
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
  "message": "Data Not Acceptable OR Not Provided"
}
```

or

```json
{
  "status": false,
  "message": "Data Update Fail."
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| message | String | Error message |

## Example

### Request

```bash
curl -X PUT \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  -F "name=Premium Plan Updated" \
  -F "description=Updated monthly premium subscription with all features" \
  https://yourdomain.com/api/subscriptions/123
```

### Response

```json
{
  "status": true,
  "message": "Data Update Successful."
}
```

## Notes

- The subscription ID must correspond to an existing subscription in the system
- You only need to include the fields you want to update
- Fields not included in the request will remain unchanged

