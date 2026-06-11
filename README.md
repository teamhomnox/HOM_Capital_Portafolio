# teamhomnox

A modern web application built with React, TypeScript, Tailwind CSS, and Supabase.

---

## 🗂 Project Structure

```
teamhomnox/
├── src/                    # Application source code
├── supabase/
│   └── migrations/         # Database migration files
├── index.html              # HTML entry point
├── package.json            # Project dependencies and scripts
├── package-lock.json       # Locked dependency tree
├── vite.config.ts          # Vite bundler configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
├── eslint.config.js        # ESLint linting rules
├── tsconfig.json           # TypeScript base configuration
├── tsconfig.app.json       # TypeScript config for the app
└── tsconfig.node.json      # TypeScript config for Node (Vite)
```

---

## 🛠 Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Framework   | React + TypeScript                |
| Bundler     | Vite                              |
| Styling     | Tailwind CSS + PostCSS            |
| Database    | Supabase (PostgreSQL + Auth)      |
| Linting     | ESLint                            |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A [Supabase](https://supabase.com/) account and project

### Installation

```bash
# Clone the repository
git clone https://github.com/teamhomnox/teamhomnox.git
cd teamhomnox

# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file in the root of the project and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Running the App

```bash
# Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Building for Production

```bash
npm run build
```

---

## 🗄 Database Migrations

Supabase migration files are stored in `supabase/migrations/`. To apply migrations, use the [Supabase CLI](https://supabase.com/docs/guides/cli):

```bash
supabase db push
```

---

## 📋 Available Scripts

| Command           | Description                        |
|-------------------|------------------------------------|
| `npm run dev`     | Start the development server       |
| `npm run build`   | Build the app for production       |
| `npm run preview` | Preview the production build       |
| `npm run lint`    | Run ESLint to check for issues     |

---

## 📄 License

This project is private. All rights reserved.
