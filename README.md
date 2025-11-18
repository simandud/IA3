# Tool Inventory App

A modern, full-stack web application for managing personal inventory and assets. Track your tools, equipment, and valuable items with ease, monitor their value, and organize everything efficiently.

## Features

### Core Functionality
- **Inventory Management**: Add, edit, delete, and view all your items
- **Category Organization**: Create custom categories with icons and colors
- **Asset Valuation**: Track purchase price, current value, and depreciation
- **Image Upload**: Attach multiple photos to each item
- **Advanced Search & Filters**: Search by name, filter by category, status, and tags
- **Status Tracking**: Mark items as in-use, stored, for-sale, for-pawn, sold, or lost
- **Dashboard Analytics**: View total value, item counts, and visual statistics

### Additional Features
- **User Authentication**: Secure JWT-based authentication
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Rich Item Details**: Brand, model, serial number, condition, location, purchase date
- **Tagging System**: Add custom tags to items for better organization
- **Real-time Statistics**: Charts and graphs showing your inventory breakdown
- **Depreciation Tracking**: Automatically calculate value loss over time

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) + bcrypt
- **File Upload**: Multer
- **Security**: Helmet, CORS, express-rate-limit
- **Validation**: express-validator

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: Zustand + React Query
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form
- **Charts**: Recharts
- **Icons**: Lucide React
- **Notifications**: React Toastify
- **Date Handling**: date-fns

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Quick Start

1. **Clone the repository**
```bash
git clone <repository-url>
cd IA3
```

2. **Install all dependencies**
```bash
npm run install-all
```

3. **Configure environment variables**

Create `.env` file in the `backend` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tool-inventory
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
NODE_ENV=development
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

4. **Start MongoDB**

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud) by updating the `MONGODB_URI` in `.env`

5. **Run the application**

Development mode (runs both backend and frontend):
```bash
npm run dev
```

Or run separately:

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Project Structure

```
IA3/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Custom middleware
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utility functions
│   │   └── server.js        # Entry point
│   ├── uploads/             # Uploaded images
│   ├── .env                 # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # State management
│   │   ├── hooks/           # Custom hooks
│   │   ├── assets/          # Static assets
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── public/              # Public assets
│   └── package.json
├── package.json             # Root package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/updatedetails` - Update user details (protected)
- `PUT /api/auth/updatepassword` - Update password (protected)

### Items
- `GET /api/items` - Get all items (protected)
  - Query params: `search`, `category`, `status`, `tags`, `page`, `limit`, `sort`
- `GET /api/items/:id` - Get single item (protected)
- `POST /api/items` - Create item (protected)
- `PUT /api/items/:id` - Update item (protected)
- `DELETE /api/items/:id` - Delete item (protected)
- `DELETE /api/items/:id/images/:imageId` - Delete item image (protected)
- `GET /api/items/stats/summary` - Get inventory statistics (protected)

### Categories
- `GET /api/categories` - Get all categories (protected)
- `GET /api/categories/:id` - Get single category (protected)
- `POST /api/categories` - Create category (protected)
- `PUT /api/categories/:id` - Update category (protected)
- `DELETE /api/categories/:id` - Delete category (protected)

## Usage Guide

### First Time Setup

1. **Register an Account**
   - Click "Sign Up" on the login page
   - Enter your name, email, and password
   - You'll be automatically logged in

2. **Create Categories**
   - Navigate to "Categories" from the main menu
   - Click "Add Category"
   - Choose a name, icon, and color
   - Add a description (optional)

3. **Add Your First Item**
   - Go to "Items" page
   - Click "Add Item"
   - Fill in the details:
     - Name and description
     - Select a category
     - Enter purchase price and current value
     - Upload photos (optional)
     - Add tags, location, and other details
   - Click "Create Item"

4. **View Dashboard**
   - The dashboard shows:
     - Total items count
     - Total current value
     - Total purchase value
     - Depreciation amount
     - Charts showing distribution by category and status

### Managing Items

- **Search**: Use the search bar to find items by name, description, brand, or model
- **Filter**: Filter by category, status, or tags
- **Edit**: Click the edit icon on any item card or detail page
- **Delete**: Click the trash icon (confirm deletion)
- **View Details**: Click "View" to see full item information

### Status Options

- **In Use**: Currently being used
- **Stored**: In storage
- **For Sale**: Available for selling
- **For Pawn**: Can be pawned
- **Sold**: Already sold
- **Lost**: Lost or missing

### Condition Options

- **New**: Brand new, never used
- **Like New**: Excellent condition
- **Good**: Normal wear and tear
- **Fair**: Some visible damage
- **Poor**: Heavy wear or damage

## Deployment

### Backend Deployment (Heroku)

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku app**
```bash
cd backend
heroku create your-app-name
```

4. **Add MongoDB Atlas**
- Create a free MongoDB Atlas cluster
- Get connection string
- Set as Heroku config var:
```bash
heroku config:set MONGODB_URI="your-mongodb-atlas-uri"
heroku config:set JWT_SECRET="your-secret-key"
heroku config:set NODE_ENV="production"
```

5. **Deploy**
```bash
git subtree push --prefix backend heroku main
```

### Frontend Deployment (Vercel/Netlify)

**Using Vercel:**

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
cd frontend
vercel --prod
```

3. **Configure environment**
- Add `VITE_API_URL` pointing to your backend URL

**Using Netlify:**

1. **Build the frontend**
```bash
cd frontend
npm run build
```

2. **Deploy to Netlify**
- Connect your GitHub repository
- Set build command: `npm run build`
- Set publish directory: `dist`
- Add environment variable: `VITE_API_URL`

### Environment Variables for Production

**Backend:**
- `PORT`: Server port (usually provided by hosting platform)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Strong secret key for JWT
- `JWT_EXPIRE`: Token expiration time (e.g., "7d")
- `NODE_ENV`: "production"
- `UPLOAD_PATH`: Path for uploads
- `MAX_FILE_SIZE`: Maximum file size in bytes

**Frontend:**
- `VITE_API_URL`: Backend API URL (e.g., "https://your-backend.herokuapp.com/api")

## Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Prevents brute force attacks
- **Helmet**: Security headers
- **CORS**: Configured cross-origin resource sharing
- **Input Validation**: Server-side validation
- **File Upload Restrictions**: Limited file types and sizes

## Performance Optimization

- **Lazy Loading**: Images loaded on demand
- **Pagination**: Items paginated for better performance
- **Query Optimization**: Indexed database queries
- **Caching**: React Query caches API responses
- **Code Splitting**: Vite automatically splits code
- **Image Optimization**: Compressed uploads

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Contact: [your-email@example.com]

## Future Enhancements

- [ ] Export inventory to CSV/PDF
- [ ] QR code generation for items
- [ ] Warranty expiration notifications
- [ ] Multi-currency support with real-time conversion
- [ ] Shared inventories for families/teams
- [ ] Mobile app (React Native)
- [ ] Barcode scanning
- [ ] Insurance valuation reports
- [ ] API for third-party integrations
- [ ] Dark mode theme

---

Built with ❤️ for better asset management
