# Tool Inventory App - Architecture Documentation

## System Overview

The Tool Inventory App is a full-stack MERN (MongoDB, Express, React, Node.js) application designed to help users manage their personal inventory of tools, equipment, and valuable items.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Pages      │  │  Components  │  │   Services   │      │
│  │ - Dashboard  │  │ - Layout     │  │ - API Client │      │
│  │ - Items      │  │ - ItemForm   │  │ - Auth       │      │
│  │ - Categories │  │ - Modals     │  │ - Items      │      │
│  │ - Profile    │  │              │  │ - Categories │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│           │                 │                  │            │
│           └─────────────────┴──────────────────┘            │
│                           │                                 │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTP/REST API
┌───────────────────────────┼─────────────────────────────────┐
│                           │                                 │
│                    ┌──────▼──────┐                         │
│                    │   Express   │                         │
│                    │   Server    │                         │
│                    └──────┬──────┘                         │
│                           │                                 │
│  ┌────────────────────────┼────────────────────────┐       │
│  │           │            │            │           │       │
│  ▼           ▼            ▼            ▼           ▼       │
│ Auth     Categories    Items       Upload      Stats      │
│ Routes    Routes       Routes    Middleware   Routes      │
│  │           │            │            │           │       │
│  ▼           ▼            ▼            ▼           ▼       │
│ Auth     Category      Item        Multer      Stats      │
│ Ctrl     Controller   Controller  (Files)    Controller   │
│  │           │            │                      │         │
│  └───────────┴────────────┴──────────────────────┘         │
│                           │                                 │
│                    ┌──────▼──────┐                         │
│                    │  Mongoose   │                         │
│                    │   Models    │                         │
│                    └──────┬──────┘                         │
│                           │                                 │
└───────────────────────────┼─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                      MongoDB Database                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │  Users   │  │  Items   │  │Categories│                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend Layer
- **React 18**: UI framework with hooks and functional components
- **Vite**: Build tool for fast development and optimized production builds
- **React Router v6**: Client-side routing
- **Zustand**: Lightweight state management for auth
- **React Query**: Server state management, caching, and data synchronization
- **Tailwind CSS**: Utility-first CSS framework
- **React Hook Form**: Form validation and management
- **Recharts**: Data visualization and charts
- **Lucide React**: Icon library
- **Axios**: HTTP client
- **date-fns**: Date formatting utilities

### Backend Layer
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **Multer**: File upload handling
- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **express-rate-limit**: Rate limiting middleware
- **Morgan**: HTTP request logger

## Data Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  avatar: String,
  role: String (enum: ['user', 'admin']),
  timestamps: true
}
```

### Item Model
```javascript
{
  name: String (required),
  description: String,
  category: ObjectId (ref: Category, required),
  purchasePrice: Number,
  currentValue: Number,
  currency: String (enum),
  condition: String (enum),
  purchaseDate: Date,
  location: String,
  tags: [String],
  images: [{
    url: String,
    filename: String,
    uploadedAt: Date
  }],
  status: String (enum),
  notes: String,
  serialNumber: String,
  brand: String,
  model: String,
  warrantyExpiry: Date,
  user: ObjectId (ref: User, required),
  timestamps: true
}
```

### Category Model
```javascript
{
  name: String (required, unique),
  description: String,
  icon: String (emoji),
  color: String (hex color),
  user: ObjectId (ref: User, required),
  timestamps: true
}
```

## API Design

### RESTful Endpoints

**Authentication:**
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Authenticate user
- GET `/api/auth/me` - Get current user
- PUT `/api/auth/updatedetails` - Update user info
- PUT `/api/auth/updatepassword` - Change password

**Items:**
- GET `/api/items` - List items (with filtering, search, pagination)
- GET `/api/items/:id` - Get item details
- POST `/api/items` - Create new item
- PUT `/api/items/:id` - Update item
- DELETE `/api/items/:id` - Delete item
- DELETE `/api/items/:id/images/:imageId` - Remove image
- GET `/api/items/stats/summary` - Get statistics

**Categories:**
- GET `/api/categories` - List all categories
- GET `/api/categories/:id` - Get category
- POST `/api/categories` - Create category
- PUT `/api/categories/:id` - Update category
- DELETE `/api/categories/:id` - Delete category

## Security Architecture

### Authentication Flow
1. User submits credentials
2. Server validates and hashes password (bcrypt)
3. JWT token generated and returned
4. Client stores token in localStorage
5. Token sent in Authorization header for protected routes
6. Server validates token on each request

### Security Measures
- **Password Security**: bcrypt hashing with salt rounds
- **JWT**: Stateless authentication with expiration
- **Rate Limiting**: Prevent brute force attacks
- **Helmet**: Security headers (XSS, CSP, etc.)
- **CORS**: Configured allowed origins
- **Input Validation**: express-validator
- **File Upload Security**: Type and size restrictions
- **NoSQL Injection Prevention**: Mongoose sanitization

## File Upload Architecture

### Upload Flow
1. Client selects images (max 5 per item)
2. FormData created with item details + files
3. Multer middleware processes upload
4. Files saved to `/uploads` directory
5. File metadata stored in item document
6. URLs returned to client
7. Client displays images

### Storage
- **Development**: Local filesystem (`./uploads`)
- **Production**: Can be configured for cloud storage (AWS S3, Google Cloud)

## State Management

### Client State (Zustand)
- User authentication state
- Token management
- Persist to localStorage

### Server State (React Query)
- Items data
- Categories data
- Statistics
- Caching (5 min stale time)
- Automatic refetching
- Optimistic updates

## Performance Optimizations

### Frontend
- **Code Splitting**: Vite automatic chunking
- **Lazy Loading**: Images loaded on demand
- **Caching**: React Query intelligent caching
- **Debounced Search**: Reduces API calls
- **Pagination**: 25 items per page
- **Image Optimization**: Compressed uploads

### Backend
- **Database Indexing**:
  - User-category compound index
  - User-status index
  - Text index for search
- **Query Optimization**: Select only needed fields
- **Pagination**: Limit results per request
- **Connection Pooling**: MongoDB connection reuse

## Scalability Considerations

### Horizontal Scaling
- Stateless backend (JWT)
- Load balancer compatible
- MongoDB replica sets

### Vertical Scaling
- Indexed queries
- Efficient data models
- Optimized aggregation pipelines

### Future Enhancements
- Redis caching layer
- CDN for static assets
- Image optimization service
- Microservices architecture
- Message queue for async tasks

## Development Workflow

### Local Development
1. MongoDB running locally
2. Backend dev server (nodemon)
3. Frontend dev server (Vite)
4. Hot module replacement
5. API proxy in Vite config

### Production Build
1. Frontend: `npm run build` (optimized bundle)
2. Backend: No build needed (Node.js)
3. Environment variables configured
4. MongoDB Atlas connection
5. Static file serving from backend

## Deployment Architecture

### Frontend (Vercel/Netlify)
- Static files served from CDN
- Automatic HTTPS
- Environment variables for API URL
- Continuous deployment from Git

### Backend (Heroku/Railway/Render)
- Node.js container
- Auto-scaling
- Environment variables
- Health checks
- Logging and monitoring

### Database (MongoDB Atlas)
- Cloud-hosted MongoDB
- Automatic backups
- Replica sets
- Monitoring and alerts

## Error Handling

### Frontend
- Try-catch blocks
- Error boundaries
- Toast notifications
- Fallback UI

### Backend
- Centralized error middleware
- Mongoose validation errors
- JWT verification errors
- File upload errors
- Custom error responses

## Testing Strategy

### Unit Tests (Future)
- Controller functions
- Utility functions
- React components
- API services

### Integration Tests (Future)
- API endpoint testing
- Database operations
- Authentication flow

### E2E Tests (Future)
- User workflows
- Critical paths

## Monitoring and Logging

### Development
- Morgan HTTP logger
- Console logging
- Error stack traces

### Production
- Structured logging
- Error tracking (Sentry)
- Performance monitoring
- Uptime monitoring

## Backup and Recovery

### Database
- MongoDB Atlas automated backups
- Point-in-time recovery
- Export/import scripts

### File Storage
- Regular backup of uploads directory
- Cloud storage redundancy

---

This architecture supports the current requirements and provides a solid foundation for future enhancements and scaling.
