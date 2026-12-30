# Myntra-Inspired E-Commerce Website

A responsive fashion e-commerce learning project built with HTML, CSS, JavaScript, Node.js, Express and MongoDB. It includes JWT-based registration and login. This independent educational project is not affiliated with Myntra.

## Features
- Responsive storefront and product browsing
- Product search and category filtering
- Product detail pages
- Shopping cart and wishlist interface
- Backend registration and login APIs
- Password hashing with bcrypt
- JWT-protected cart, wishlist and order API routes
- MongoDB persistence through Mongoose

## Technology Stack
| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | bcryptjs, jsonwebtoken |
| Version control | Git, GitHub |

## Project Structure
```text
myntra-website/
├── admin.html
├── app.js
├── cart.html
├── contact.html
├── index.html
├── login.html
├── product.html
├── register.html
├── server.js
├── seed.js
├── style.css
├── wishlist.html
├── package.json
├── .env.example
└── README.md
```

## Requirements
- Node.js 18+
- npm
- MongoDB local instance or MongoDB Atlas database

## Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/kunal07-cmyk/myntra-website.git
   cd myntra-website
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your own MongoDB URI and a random JWT secret of at least 32 characters.
4. Start the app:
   ```bash
   npm start
   ```
5. Open http://localhost:1110.

The Express server serves the website and API from the same origin. Do not open the HTML files directly with `file://`.

## Authentication

### Register
`POST /api/auth/register`

JSON body:
```json
{ "name": "Example User", "email": "user@example.com", "password": "a-strong-password" }
```

The server validates the fields, normalizes email addresses, hashes passwords with bcrypt (12 salt rounds), stores the user in MongoDB and returns a signed access token plus a public user profile. Duplicate email addresses return HTTP 409.

### Login
`POST /api/auth/login`

JSON body:
```json
{ "email": "user@example.com", "password": "a-strong-password" }
```

The server retrieves the password hash and verifies it with `bcrypt.compare()`. Invalid credentials return a generic error response.

### Protected requests
Include the token in the request header:
```http
Authorization: Bearer <access-token>
```

The `authenticateToken` middleware checks the signature, issuer, audience and expiry before allowing access to protected cart, wishlist and order routes. Access tokens expire after one hour. The browser client stores the token in `sessionStorage` and clears it on logout or when the browser session ends.

For production systems with sensitive accounts, prefer secure HttpOnly, SameSite cookies with CSRF protection rather than browser-readable token storage. Always use HTTPS.

## API Overview
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| GET / POST / DELETE | `/api/cart` | JWT required |
| GET / POST / DELETE | `/api/wishlist` | JWT required |
| GET / POST | `/api/orders` | JWT required |
| POST | `/api/contact` | Public |

## Seed Sample Products
Run `npm run seed` after configuring the environment. **Warning:** the seed script clears the products collection before inserting its sample catalogue. Do not run it against a database containing products you need to retain.

## Deployment
Deploy the Node.js application to a host that supports persistent server processes. Configure `MONGODB_URI`, `JWT_SECRET`, `PORT` and `CLIENT_ORIGIN` as environment variables in the hosting dashboard. Use HTTPS and a database user with least-privilege permissions. GitHub Pages cannot host this Express API.

## Security Notes
- Passwords are hashed and password hashes are excluded from normal user queries.
- Database credentials and JWT secrets are read from environment variables, not source code.
- Login attempts are throttled in-process; use a shared rate-limit store for multiple server instances.
- Rotate any credentials that were previously committed. Removing them from the latest source does not remove them from Git history.

## Current Limitations
This is a portfolio/learning project, not a production commerce platform. Payment processing, email verification, password reset, refresh-token rotation, full admin authorization, complete frontend-to-API cart/wishlist integration and automated test coverage are not implemented.

## Author
**Kunal Mahajan**

## Disclaimer
This project is independently developed for educational and portfolio purposes. Myntra is a trademark of its respective owner. This project is not affiliated with or endorsed by Myntra.


## Admin product management

The admin page is available at `/admin.html`. Configure a private `ADMIN_API_KEY` environment variable on the server before using it. Enter that key in the admin page to create or delete products. Do not commit the real key to GitHub or share it in chat.

Products are stored in MongoDB and can be viewed through `/products.html`. Product details are served from `/p.html?id=<product-id>`. Cart, wishlist, checkout, and contact submissions use the Express API.

## Deployment environment variables

Set `MONGODB_URI`, `JWT_SECRET`, and `ADMIN_API_KEY` in your hosting provider's environment settings. Set `CLIENT_ORIGIN` only when the frontend is hosted on a separate origin. The host supplies `PORT` automatically.
