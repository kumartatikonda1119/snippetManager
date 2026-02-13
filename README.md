# Code Snippet Manager

A production-ready code snippet management application built with React and Monaco Editor. Save, organize, and share your code snippets with syntax highlighting, theme support, and GitHub Gist integration.

![Code Snippet Manager](https://img.shields.io/badge/React-18.3.1-blue)
![Monaco Editor](https://img.shields.io/badge/Monaco%20Editor-4.6.0-green)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.14-cyan)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)

## Features

- 📝 **Create, Edit, and Delete Snippets** - Full CRUD functionality for managing code snippets
- 🎨 **Monaco Editor Integration** - The same powerful editor that powers VS Code
- 🌙 **Dark/Light Theme** - Toggle between themes with persistent preference
- 🔍 **Search & Filter** - Search by title or content, filter by tags
- 🏷️ **Tag System** - Organize snippets with custom tags
- 📋 **Copy to Clipboard** - Quick copy snippet content
- 🔗 **Shareable Links** - Generate read-only links to share snippets
- 📦 **GitHub Gist Integration** - Import from and export to GitHub Gists
- 💾 **Local Storage Persistence** - All data stored locally in your browser
- 📁 **Backup & Restore** - Export/import your entire snippet collection
- 🐳 **Docker Ready** - Containerized for easy deployment

## Tech Stack

- **React 18** - UI Framework
- **Vite** - Build Tool
- **Monaco Editor** - Code Editor
- **Zustand** - State Management
- **React Router DOM** - Client-side Routing
- **Tailwind CSS** - Styling
- **Docker & Nginx** - Containerization

## Quick Start

### Using Docker (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd snippet-manager

# Start with Docker Compose
docker-compose up --build -d

# The application will be available at http://localhost:3000
```

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
snippet-manager/
├── src/
│   ├── components/
│   │   ├── editor/
│   │   │   └── CodeEditor.jsx      # Monaco Editor component
│   │   ├── layout/
│   │   │   └── Header.jsx          # App header with search & actions
│   │   └── sidebar/
│   │       └── Sidebar.jsx         # Snippet list & tags
│   ├── hooks/
│   │   └── useDebounce.js          # Debounce hook for search
│   ├── pages/
│   │   ├── Dashboard.jsx           # Main dashboard page
│   │   └── ViewSnippet.jsx         # Read-only snippet view
│   ├── services/
│   │   └── gistService.js          # GitHub Gist API integration
│   ├── store/
│   │   └── snippetStore.js         # Zustand state management
│   ├── App.jsx                     # Main app component
│   ├── index.css                   # Tailwind CSS & custom styles
│   └── main.jsx                    # React entry point
├── public/
├── docker-compose.yml              # Docker Compose configuration
├── Dockerfile                      # Docker build configuration
├── nginx.conf                      # Nginx configuration for SPA
├── .env.example                    # Environment variables template
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Optional: GitHub Personal Access Token for higher API rate limits
VITE_GITHUB_TOKEN=your_github_token_here
```

## Usage Guide

### Creating a Snippet

1. Click the "New Snippet" button in the sidebar
2. Enter a title, select a language, and add tags (comma-separated)
3. Write your code in the Monaco Editor
4. Click "Save Snippet"

### Searching & Filtering

- Use the search bar to find snippets by title or content
- Click on tags to filter snippets by tag
- Click "Clear" to remove the tag filter

### GitHub Gist Integration

**Importing from Gist:**

1. Click "Import" in the header
2. Paste a public Gist URL
3. Click "Import Gist"

**Exporting to Gist:**

1. Select a snippet
2. Click "Export Gist" button
3. A new public Gist will be created

### Backup & Restore

- Click "Backup" to download all snippets as JSON
- Click "Restore" to import snippets from a backup file

### Sharing Snippets

1. Select a snippet
2. Click "Share" to copy the shareable link
3. The link leads to a read-only view of the snippet

## API Endpoints Used

- `GET https://api.github.com/gists/:id` - Fetch a public Gist
- `POST https://api.github.com/gists` - Create an anonymous Gist

## Local Storage

All snippet data is stored in `localStorage` with the key `code_snippets_data`. This includes:

- Snippet content, titles, languages, and tags
- Theme preference

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - The code editor that powers VS Code
- [Zustand](https://github.com/pmndrs/zustand) - Lightweight state management
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Vite](https://vitejs.dev/) - Next-generation frontend tooling
