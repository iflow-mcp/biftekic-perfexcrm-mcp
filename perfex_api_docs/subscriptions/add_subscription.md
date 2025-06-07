# Add New Subscription

This endpoint allows you to create a new subscription in the Perfex CRM system.

## Endpoint

```
POST yourdomain.com/api/subscriptions/
```

## Headers

| Field | Type | Description |
|-------|------|-------------|
| authtoken | String | Authentication token, generated from admin area |

## Parameters

| Field | Type | Description |
|-------|------|-------------|
| name | String | New subscription name |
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
  "message": "Data Added Successfully"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (true) |
| message | String | Success message |

## Error Response

**Status Code:** 400 Bad Request

```json
{
  "status": false,
  "error": "Data not Added"
}
```

| Field | Type | Description |
|-------|------|-------------|
| status | Boolean | Request status (false) |
| error | String | Error message |

## Example

### Request

```bash
curl -X POST \
  -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" \
  -F "name=Premium Plan" \
  -F "description=Monthly premium subscription with all features" \
  -F "description_in_item=1" \
  -F "clientid=3" \
  -F "date=2023-06-01" \
  -F "terms=Monthly billing" \
  -F "currency=1" \
  -F "tax_id=2" \
  https://yourdomain.com/api/subscriptions/
```

### Response

```json
{
  "status": true,
  "message": "Data Added Successfully"
}
```

## Notes

- All required fields must be provided in the request
- The clientid must correspond to an existing client in the system
- The date format must be YYYY-MM-DD

