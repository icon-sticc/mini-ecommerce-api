# Mini E-Commerce REST API

A REST API for managing users, categories and products, built with Express.js and MySQL. It has no authentication: every endpoint is public, as the assignment requires.

**Technology:** Node.js, Express.js 5, MySQL, mysql2, dotenv, Postman

## Getting started

You need Node.js 18.11 or newer and a running MySQL server.

1. Install the packages:

   ```bash
   npm install
   ```

2. Create the database, tables and sample data (running this again resets the data):

   ```bash
   mysql -u root -p < database.sql
   ```

   You can also open `database.sql` in MySQL Workbench or import it in phpMyAdmin.

3. Copy `.env.example` to `.env` and enter your MySQL details:

   ```env
   PORT=3000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=mini_ecommerce
   ```

4. Start the server:

   ```bash
   npm start
   ```

   Use `npm run dev` to restart automatically when a file changes. The API runs at `http://localhost:3000`.

## Project architecture

```text
mini-ecommerce-api/
├── server.js                    Starts the app, registers middleware and routes
├── database.sql                 Database, tables and sample data
├── .env.example                 Template for .env
├── config/
│   └── database.js              MySQL connection pool
├── middleware/
│   ├── logger.middleware.js     Logs the method and URL of each request
│   ├── validate.middleware.js   Validates IDs and request bodies
│   └── error.middleware.js      404 handler and JSON error responses
├── routes/
│   ├── user.routes.js
│   ├── category.routes.js
│   └── product.routes.js
├── utils/
│   └── app-error.js             Error class that carries an HTTP status
└── postman/
    └── mini-ecommerce-api.postman_collection.json
```

A request passes through these steps:

```text
Request → logger → express.json() → router → validation → route handler → MySQL → JSON response
                                       └── any error ──→ error handler ──→ JSON error
```

## Modules

- **Users:** CRUD. Emails are checked for format, saved in lowercase and must be unique.
- **Categories:** CRUD. A category that still has products cannot be deleted (409).
- **Products:** CRUD, search by name and filter by category. Each product is returned with its category details.

## Database design

```mermaid
erDiagram
    categories ||--o{ products : contains
    users {
        INT id PK
        VARCHAR(100) name
        VARCHAR(150) email UK
        TIMESTAMP created_at
    }
    categories {
        INT id PK
        VARCHAR(100) name
        TEXT description
        TIMESTAMP created_at
    }
    products {
        INT id PK
        VARCHAR(150) name
        TEXT description
        DECIMAL price
        INT stock
        VARCHAR(255) image
        INT category_id FK
        TIMESTAMP created_at
    }
```

`products.category_id` is a foreign key to `categories.id`. It uses `ON DELETE RESTRICT`, so MySQL also blocks deleting a category that has products. Users are independent records.

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get a user by ID |
| POST | `/api/users` | Create a user |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user |
| GET | `/api/categories` | Get all categories |
| GET | `/api/categories/:id` | Get a category by ID |
| POST | `/api/categories` | Create a category |
| PUT | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |
| GET | `/api/products` | Get all products |
| GET | `/api/products?search=laptop` | Search products by name |
| GET | `/api/products?category_id=1` | Filter products by category |
| GET | `/api/products/:id` | Get a product by ID |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

`search` and `category_id` can be used together. PUT replaces the whole record, so send every field; an optional field that is left out becomes `null`.

### Request bodies

| Module | Required | Optional |
| --- | --- | --- |
| User | `name`, `email` | |
| Category | `name` | `description` |
| Product | `name`, `price` (0 or more, up to 2 decimals), `stock` (whole number, 0 or more), `category_id` | `description`, `image` |

Example for `POST /api/products`:

```json
{
  "name": "Gaming Laptop",
  "description": "16GB RAM, 512GB SSD",
  "price": 1199.99,
  "stock": 8,
  "image": "gaming-laptop.jpg",
  "category_id": 1
}
```

### Responses

Success:

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": 4,
    "name": "Sok Dara",
    "email": "sok@example.com",
    "created_at": "2026-12-28T00:39:03.000Z"
  }
}
```

Error (`errors` is only included for validation failures):

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["email is not a valid email address"]
}
```

| Status | When it is used |
| --- | --- |
| 200 | Record retrieved, updated or deleted |
| 201 | Record created |
| 400 | Invalid input, invalid ID, or `category_id` that does not exist |
| 404 | Record or route not found |
| 409 | Duplicate email, or category still has products |
| 500 | Server or database error |

## Testing with Postman

1. Start the server.
2. In Postman, choose **Import** and select `postman/mini-ecommerce-api.postman_collection.json`.
3. Run the whole collection from top to bottom.

The collection covers every endpoint plus validation and error cases. It creates its own test records and deletes them at the end. If your server uses another port, change the `baseUrl` collection variable.
