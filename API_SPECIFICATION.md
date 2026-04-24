## 📡 Roha Bakery API Specification
*Generated: 2026-04-24*

### 🔐 Authentication
**Note:** These handlers are implemented in `authController.ts` but are not yet mounted to an `/api/auth` route in `server.ts`.
- `POST /api/auth/register`
  - **Description**: Register a new customer.
  - **Authentication Required?**: Public
  - **Request Body Schema**: `{ email!: string, password!: string, name?: string }`
  - **Response Schema**: `{ success: true, message: string, token: string, user: { id: string, email: string, name: string, role: string } }`
  - **Error Responses**: `400: Validation error / User already exists`, `500: Server error`

- `POST /api/auth/login`
  - **Description**: Authenticate a user and receive a JWT.
  - **Authentication Required?**: Public
  - **Request Body Schema**: `{ email!: string, password!: string }`
  - **Response Schema**: `{ success: true, message: string, token: string, user: { id: string, email: string, name: string, role: string } }`
  - **Error Responses**: `400: Validation error`, `401: Invalid credentials`, `500: Server error`

### 🥐 Products
- `GET /api/products`
  - **Description**: Get a list of all products.
  - **Authentication Required?**: Public
  - **Query Params**: `?category=string&bestSeller=true|false`
  - **Response Schema**: `{ success: true, count: number, data: Array<{ id: string, name: string, description: string, price: number, image: string, category: string, rating: number, inStock: boolean }> }`
  - **Error Responses**: `500: Server Error`

- `GET /api/products/:id`
  - **Description**: Get a specific product by ID.
  - **Authentication Required?**: Public
  - **Path Params**: `:id` (Product UUID)
  - **Response Schema**: `{ success: true, data: { id: string, name: string, description: string, price: number, image: string, category: string, rating: number, inStock: boolean } }`
  - **Error Responses**: `404: Product not found`, `500: Server Error`

- `POST /api/products`
  - **Description**: Create a new product.
  - **Authentication Required?**: Admin (Currently missing `protect` middleware in routes)
  - **Request Body Schema**: `{ name!: string, description?: string, longDesc?: string, price!: number, oldPrice?: number, image!: string, images?: string[], category?: string, categoryId?: string, bestSeller?: boolean, inStock?: boolean }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, name: string, price: number, ... } }`
  - **Error Responses**: `400: Missing required fields`, `500: Server Error`

- `PUT /api/products/:id`
  - **Description**: Update an existing product.
  - **Authentication Required?**: Admin
  - **Status**: *Not Yet Implemented*

- `DELETE /api/products/:id`
  - **Description**: Delete a product.
  - **Authentication Required?**: Admin
  - **Status**: *Not Yet Implemented*

- `GET /api/products/:id/related`
  - **Description**: Get up to 4 related products by category.
  - **Authentication Required?**: Public
  - **Path Params**: `:id` (Current Product UUID)
  - **Response Schema**: `{ success: true, data: Array<{ id: string, name: string, price: number, image: string, ... }> }`
  - **Error Responses**: `500: Error fetching related products`

- `POST /api/products/:id/reviews`
  - **Description**: Add a user review to a product and update the average rating.
  - **Authentication Required?**: Customer (JWT)
  - **Path Params**: `:id` (Product UUID)
  - **Request Body Schema**: `{ rating!: number, comment?: string }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, rating: number, comment: string, productId: string, userId: string } }`
  - **Error Responses**: `400: Error adding review`, `401: Not authorized`

### 🛒 Orders
- `POST /api/orders`
  - **Description**: Create a new order (with optional guest checkout).
  - **Authentication Required?**: Public / Customer (Optional)
  - **Request Body Schema**: 
    ```typescript
    {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      deliveryPoint?: string;
      deliveryDate?: string;
      paymentMethod?: string;
      transactionId?: string;
      receiptUrl?: string;
      total!: number;
      deliveryFee?: number;
      items!: Array<{
        productId!: string;
        quantity!: number;
        price!: number;
      }>;
    }
    ```
  - **Response Schema**: `{ success: true, message: string, data: { id: string, total: number, items: Array<any> } }`
  - **Error Responses**: `400: Error creating order`

- `GET /api/orders/my-orders`
  - **Description**: Get all orders for the currently authenticated customer.
  - **Authentication Required?**: Customer (JWT)
  - **Response Schema**: `{ success: true, data: Array<{ id: string, total: number, status: string, items: Array<any>, createdAt: string }> }`
  - **Error Responses**: `401: Not authorized`, `500: Error fetching your orders`

- `GET /api/orders`
  - **Description**: Get all orders in the system.
  - **Authentication Required?**: Admin (JWT + Role)
  - **Response Schema**: `{ success: true, data: Array<{ id: string, total: number, status: string, items: Array<any>, createdAt: string }> }`
  - **Error Responses**: `500: Error fetching orders`

- `PATCH /api/orders/:id/status`
  - **Description**: Update the status of an order.
  - **Authentication Required?**: Admin (JWT + Role)
  - **Path Params**: `:id` (Order UUID)
  - **Request Body Schema**: `{ status!: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'COMPLETED' | 'CANCELLED' }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, status: string } }`
  - **Error Responses**: `400: Error updating order status`

- `DELETE /api/orders/:id`
  - **Description**: Delete an order record entirely.
  - **Authentication Required?**: Admin (JWT + Role)
  - **Path Params**: `:id` (Order UUID)
  - **Response Schema**: `{ success: true, message: string }`
  - **Error Responses**: `400: Error deleting order`

### 👤 User Profile
- `GET /api/users/profile`
  - **Description**: Retrieve the current user's profile details.
  - **Authentication Required?**: Customer (JWT)
  - **Response Schema**: `{ success: true, data: { id: string, name: string, email: string, phone: string, address: string, role: string, createdAt: string } }`
  - **Error Responses**: `401: Not authorized`, `404: User not found`, `500: Error fetching profile`

- `PUT /api/users/profile`
  - **Description**: Update personal profile details.
  - **Authentication Required?**: Customer (JWT)
  - **Request Body Schema**: `{ name?: string, phone?: string, address?: string }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, name: string, email: string, phone: string, address: string, role: string, createdAt: string } }`
  - **Error Responses**: `400: Error updating profile`, `401: Not authorized`

### 📬 Contact & Newsletter
- `POST /api/contact`
  - **Description**: Submit a message through the contact form.
  - **Authentication Required?**: Public
  - **Request Body Schema**: `{ name!: string, email!: string, message!: string }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, name: string, email: string, message: string } }`
  - **Error Responses**: `400: Validation error`

- `POST /api/newsletter`
  - **Description**: Subscribe an email to the newsletter.
  - **Authentication Required?**: Public
  - **Request Body Schema**: `{ email!: string }`
  - **Response Schema**: `{ success: true, message: string, data: { id: string, email: string } }`
  - **Error Responses**: `400: Email already subscribed / Validation error`

### 📊 Admin Dashboard
- `GET /api/dashboard/stats`
  - **Description**: Fetch high-level statistics for the admin dashboard.
  - **Authentication Required?**: Admin (JWT + Role)
  - **Response Schema**: `{ success: true, data: { totalOrders: number, totalRevenue: number, recentOrders: Array<any> } }`
  - **Error Responses**: `500: Error fetching stats`

### 📤 File Uploads
- `POST /api/uploads`
  - **Description**: Upload a single image to Cloudinary.
  - **Authentication Required?**: Public
  - **File Upload Details**: Field: `file`, Accepts: `image/jpeg, image/png, image/webp`
  - **Response Schema**: `{ success: true, message: string, url: string }`
  - **Error Responses**: `400: No file uploaded`, `500: Server error`

### 🧪 Testing Notes
- Base URL for local: `http://localhost:5000`
- Base URL for production: `[To be set after deployment]`
- All requests must include `Content-Type: application/json` except file uploads (`multipart/form-data`).
- Authenticated requests require header: `Authorization: Bearer <JWT_TOKEN>`

### ⚠️ Known Limitations / TODOs
- **Missing Auth Mounting**: `routes/authRoutes.ts` needs to be created or mapped to `/api/auth` inside `server.ts`. `authController.ts` functions currently have no direct route mappings handling them.
- **Missing Product Endpoints**: `PUT /api/products/:id` and `DELETE /api/products/:id` controllers are not yet implemented.
- **Missing Auth Middleware**: `POST /api/products` is currently missing the `protect` and `adminOnly` middleware in `productRoutes.ts`.
- **Missing Auth Middleware**: `POST /api/uploads` doesn't enforce authentication/authorization.
