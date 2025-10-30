# Team Task & Learning Management App

A modern task management application with learning insights, gamification, and team collaboration features built with React, TypeScript, Vite, and Supabase.

## 📁 Project Structure

```
package/
├── team-task-learning-app/     # Main React application
│   ├── src/                     # Source code
│   ├── public/                  # Static assets
│   ├── dist/                    # Build output
│   └── package.json             # App dependencies
├── supabase/                    # Database & backend
│   ├── migrations/              # SQL migration files (in order)
│   ├── functions/               # Supabase Edge Functions
│   └── tables/                  # Table schema documentation
├── docs/                        # Design & research documentation
│   ├── design-specification.md
│   ├── design-tokens.json
│   └── research/                # UI/UX research notes
└── SIGNUP_AND_DASHBOARD_FIX.md  # Latest troubleshooting guide

```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm/pnpm
- Supabase account and project

### 1. Install Dependencies
```powershell
cd team-task-learning-app
npm install
```

### 2. Configure Environment
Create `.env` file in `team-task-learning-app/`:
```env
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Apply Database Migrations
In Supabase SQL Editor, run migrations in order:
1. `1761799639_add_has_learning_to_tasks.sql`
2. `1761799657_setup_rls_policies.sql`
3. `1761799684_create_functions_and_triggers.sql`
4. `1761802095_add_gamification_and_comments_tables.sql`
5. `1761802136_create_gamification_functions.sql`
6. `1761804003_create_missing_gamification_tables.sql`
7. `1761808500_create_profile_trigger.sql`
8. `1761810500_corrected_comprehensive_rls_fix.sql`
9. **`1761812000_fix_duplicate_profile_creation.sql`** ← Latest fix (required)

### 4. Run Development Server
```powershell
npm run dev
```

Open http://localhost:5174

## 🔧 Recent Fixes Applied

### Signup Error Fix
**Issue**: "Database error saving new user" with duplicate key violation  
**Fix**: Migration `1761812000_fix_duplicate_profile_creation.sql` makes profile creation idempotent  
**Details**: See `SIGNUP_AND_DASHBOARD_FIX.md`

### Dashboard Performance
**Added**: Performance timing logs to identify slow queries  
**Check**: Open browser console to see query durations

## 📊 Database Migrations

All migrations are in `supabase/migrations/` and should be run in timestamp order.

**Key Migrations:**
- `1761799657_setup_rls_policies.sql` - Initial RLS policies
- `1761808500_create_profile_trigger.sql` - Auto-create profiles on signup
- `1761810500_corrected_comprehensive_rls_fix.sql` - Comprehensive RLS update
- `1761812000_fix_duplicate_profile_creation.sql` - **Latest fix** (prevents duplicate errors)

## 🧪 Testing

### Demo Accounts
- **Admin**: admin@demo.com / demo123
- **Member**: member@demo.com / demo123

### Test Signup
1. Navigate to /signup
2. Create new account
3. Should succeed without database errors

### Test Dashboard Performance
1. Login as admin
2. Open DevTools console
3. Look for timing logs (e.g., "⏱️ Dashboard data fetch: 350ms")

## 📝 Available Scripts

In `team-task-learning-app/`:

```powershell
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Lint code
```

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI**: Tailwind CSS, Radix UI, Lucide Icons
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts

## 📖 Documentation

- `SIGNUP_AND_DASHBOARD_FIX.md` - Latest troubleshooting guide
- `docs/design-specification.md` - UI/UX design specs
- `docs/research/` - Research on task management & learning UIs

## 🐛 Troubleshooting

### Signup fails with "Database error"
→ Apply migration `1761812000_fix_duplicate_profile_creation.sql`

### Dashboard loads slowly
→ Check console timing logs, ensure all migrations are applied

### RLS policy errors
→ Verify `1761810500_corrected_comprehensive_rls_fix.sql` is applied

### Missing profiles for users
→ Check trigger exists: `SELECT * FROM pg_trigger WHERE tgname = 'create_profile_on_user_signup';`

## 📦 Build for Production

```powershell
cd team-task-learning-app
npm run build
```

Output in `dist/` folder ready to deploy to:
- Vercel
- Netlify
- Supabase Hosting
- Any static hosting service

## 🔐 Security Notes

- All database operations use Row Level Security (RLS)
- Auth handled by Supabase Auth
- Environment variables required for API keys
- Service role key only used in Edge Functions (not exposed to client)

## 📄 License

Private project - all rights reserved.

---

**Need help?** Check `SIGNUP_AND_DASHBOARD_FIX.md` for detailed troubleshooting steps.
