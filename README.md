K.Collection

Women Clothing Site

## Authentication setup

Copy `.env.example` to `.env.local`, then configure:

- `MONGODB_URI`: your MongoDB connection string, including the database name.
- `JWT_SECRET`: a private random secret of at least 32 bytes. Generate one with
  `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.

Keep `.env.local` private and restart the Next.js server after changing it. The
login page supports registration and sign-in; the account page requires a valid
session and includes sign-out. Authentication requests use HTTP-only cookies.
Do not test registration or login until both environment variables are set and
MongoDB is reachable.

## Checkout, product images, and contact messages

Cash on Delivery is the only currently available checkout method. EasyPaisa,
NayaPay, and SadaPay are shown as Coming Soon and rejected by the order API.
New payment screenshot uploads are disabled. Existing order and payment-proof
records are preserved; the admin-only proof endpoint can continue to display
existing private Cloudinary proofs without enabling uploads or migrating data.

Admins add and edit product images by entering one or more HTTPS or site-relative
image URLs (maximum 10); clearing the field removes the product's image
references. Existing product image URLs remain unchanged and continue to render.
Use image URLs that are intended for public product display. Product image files
are not uploaded or stored by this application.

The contact form validates and stores messages in MongoDB. Only an authenticated
admin can list them in the Admin > Messages section.

To keep historical private Cloudinary proof previews working, configure
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` as
server-side variables in local `.env.local` or the deployment environment. The
application uses them only to verify and stream existing authenticated proofs;
no upload or public proof URL is generated. Keep these variables out of client
code and never use a `NEXT_PUBLIC_` prefix. If no historical Cloudinary proofs
need to remain viewable, the variables can be removed after that access is no
longer required.

Order creation and stock updates use MongoDB transactions. Use a replica-set
deployment such as MongoDB Atlas; a standalone MongoDB server does not support
these order operations. The MongoDB client is reused per serverless instance
with a capped connection pool.

## Admin access

Admin access uses the authenticated user's MongoDB `role`. New accounts are
created as `customer`; existing records without a valid role are safely migrated
to `customer` without changing records already marked `admin`. To promote an
account, update it directly in MongoDB Atlas:

```javascript
db.users.updateOne(
  { email: "YOUR_ACCOUNT_EMAIL" },
  { $set: { role: "admin" } }
)
```

The `/admin` page and every admin API request check the current MongoDB role.
Registration and customer requests cannot set or change roles.
