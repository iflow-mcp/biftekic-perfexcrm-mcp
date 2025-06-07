# Basic Information

## Introduction

Perfex API operates over HTTP/HTTPS and uses JSON as its data format. It is a RESTful API and utilizes HTTP methods and HTTP status codes to specify requests and responses.

To get started using the API you first need an **API token**, after activating the API module through your API Management section (Perfex CRM's admin dashboard) and assign the respective permissions to it.

## Installation

1. Download the API module from CodeCanyon
2. Upload it in the Modules section of your Perfex CRM installation
3. Press Activate and enter your license key

## Creating an API Token

1. Sign in into Perfex's CRM backend as an admin
2. Go to **API → API Management**
3. Create a new token
4. Make sure to copy the token and fill all necessary information (permissions etc)

## Usage of the API

Available commands of the API are described in the documentation, along with their request-response examples for every endpoint.

The API uses:
- **authtoken** header value for authentication
- **multipart-form** type for data operations (POST/PUT)

## Sample Usage (Example Command)

**Scenario**: Your token is `jEheVytlAoFl7F8MqUQ7jAo2hOXAS` and you need to list all available customers of your Perfex's installation through a cURL request.

**Use Case**: Execute the following terminal command:

```bash
curl -H "authtoken: jEheVytlAoFl7F8MqUQ7jAo2hOXAS" https://mysite.com/api/customers
```

The response that you are supposed to receive, under a 200 OK status code, will be similar to the following:

```json
[
   {
      "stripe_id": null,
      "active": "1",
      "vat": "1234567890",
      "address": "Test Address",
      "billing_country": "0",
      "phonenumber": "1234567890",
      "registration_confirmed": "1",
      "longitude": null,
      "billing_city": "",
      "state": "Test State",
      "shipping_zip": "",
      "billing_zip": "",
      "city": "Test City",
      "shipping_country": "0",
      "billing_street": "",
      "datecreated": "2019-11-29 12:34:56",
      "company": "Jk Technologies",
      "shipping_street": "",
      "zip": "123456",
      "billing_state": "",
      "leadid": null,
      "addedfrom": "8",
      "userid": "3",
      "default_language": "english",
      "shipping_state": "",
      "show_primary_contact": "0",
      "country": "102",
      "default_currency": "3",
      "shipping_city": "",
      "latitude": null,
      "website": "https://example.com"
   },
   {
      "website": "https://example2.com",
      "latitude": null,
      "default_currency": "0",
      "shipping_city": "London",
      "country": "235",
      "show_primary_contact": "0",
      "shipping_state": "Greater London",
      "default_language": "",
      "addedfrom": "1",
      "userid": "1",
      "leadid": null,
      "billing_state": "Greater London",
      "zip": "WC1 ASW",
      "shipping_street": "123 Road Street",
      "company": "Sample Company LTD",
      "datecreated": "2019-04-02 13:38:28",
      "billing_street": "123 Road Street",
      "shipping_country": "235",
      "city": "London",
      "billing_zip": "WC1 ASW",
      "shipping_zip": "WC1 ASW",
      "longitude": null,
      "registration_confirmed": "1",
      "billing_city": "London",
      "state": "Greater London",
      "phonenumber": "+44 210 7298299",
      "billing_country": "235",
      "address": "123 Road Street",
      "vat": "123456789",
      "active": "1",
      "stripe_id": null
   }
]
```

## Important Notes

If you are not familiar with REST APIs, it is strongly suggested that you hire a professional in order to have your third party connections done. Familiarization with REST APIs is a prerequisite for this item and getting you into its learning falls outside the scope of the support of this item.

