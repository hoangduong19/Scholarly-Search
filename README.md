# Scholarly - Math Test Discovery System

A comprehensive math test discovery and matching system for parents, students, and educators. Find similar exercises, search by curriculum metadata, and organize study materials efficiently.

## 🏗️ Architecture

### Backend (Express.js)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with pgvector extension
- **OCR**: Tesseract.js for image text extraction
- **Authentication**: API Key based (configurable)
- **File Upload**: Multer with size limits

### Frontend (React + Vite)
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Routing**: React Router v6
- **State Management**: React Hooks
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+ with pgvector extension
- npm or yarn

### Database Setup

1. **Install PostgreSQL with pgvector:**
   ```bash
   # For Ubuntu/Debian
   sudo apt-get install postgresql-14-pgvector
   
   # For macOS (with Homebrew)
   brew install postgresql@14 pgvector
   ```

2. **Create database and enable extension:**
   ```sql
   CREATE DATABASE scholarly_db;
   \c scholarly_db;
   CREATE EXTENSION IF NOT EXISTS vector;
   ```

3. **Run schema:**
   ```bash
   psql -d scholarly_db -f backend/database/schema.sql
   ```

### Backend Setup

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The backend will be available at `http://localhost:3001`

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## 📡 API Endpoints

### Search
- `GET /api/v1/search/tests` - Search tests by metadata filters
- Query parameters: `grade`, `city`, `subject`, `topic`, `examType`, `year`, `sourceWebsite`

### Similarity
- `POST /api/v1/similarity/image` - Find similar problems by image upload
- `POST /api/v1/similarity/text` - Find similar problems by text input

### Collections
- `GET /api/v1/collections` - Get all collections
- `POST /api/v1/collections` - Create new collection
- `GET /api/v1/collections/:id` - Get specific collection with items
- `PUT /api/v1/collections/:id` - Update collection
- `DELETE /api/v1/collections/:id` - Delete collection
- `POST /api/v1/collections/:id/items` - Add item to collection
- `DELETE /api/v1/collections/:id/items/:testId` - Remove item from collection

## 🎨 Features

### Search & Discovery
- **Metadata Search**: Filter by grade, subject, topic, exam type, year, and location
- **Similarity Search**: Upload images or paste text to find mathematically similar problems
- **Smart Categorization**: Results categorized as exact matches, near matches, and topic matches

### Collection Management
- **Personal Libraries**: Create and organize collections of exercises
- **Export Options**: Print lists or export to PDF
- **Analytics**: Track usage patterns and focus areas

### User Experience
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Modern UI**: Clean, academic-inspired design with smooth interactions
- **Real-time Feedback**: Toast notifications and loading states

## 🗂️ Project Structure

```
scholarly/
├── backend/
│   ├── config/
│   │   └── database.js          # PostgreSQL connection
│   ├── models/
│   │   ├── Test.js              # Test model
│   │   └── Collection.js        # Collection model
│   ├── routes/
│   │   ├── search.js            # Search endpoints
│   │   ├── similarity.js        # Similarity endpoints
│   │   └── collections.js      # Collection endpoints
│   ├── services/
│   │   └── similarityService.js # OCR & embedding services
│   ├── database/
│   │   └── schema.sql           # Database schema
│   ├── server.js                # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.tsx      # Main layout component
│   │   ├── pages/
│   │   │   ├── HomePage.tsx      # Homepage
│   │   │   ├── SearchResultsPage.tsx
│   │   │   ├── MyLibraryPage.tsx
│   │   │   └── SimilarityPage.tsx
│   │   ├── lib/
│   │   │   └── api.ts           # API client
│   │   ├── App.tsx              # Main app component
│   │   └── main.tsx             # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
- `DB_HOST` - PostgreSQL host (default: localhost)
- `DB_PORT` - PostgreSQL port (default: 5432)
- `DB_NAME` - Database name (default: scholarly_db)
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `PORT` - Backend port (default: 3001)
- `OPENAI_API_KEY` - For embedding generation (optional)
- `MAX_FILE_SIZE` - Max upload size in bytes (default: 10MB)

**Frontend:**
- `VITE_API_URL` - Backend API URL (default: http://localhost:3001/api/v1)

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📈 Production Deployment

1. **Build frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Start backend in production:**
   ```bash
   cd backend
   NODE_ENV=production npm start
   ```

3. **Serve static files:**
   - Configure your web server to serve the frontend build from `frontend/dist`
   - Proxy API requests to the backend server

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the Apache 2.0 License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Tesseract.js** - OCR functionality
- **pgvector** - Vector similarity search
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide** - Beautiful icons
- **Material Design** - Design inspiration
