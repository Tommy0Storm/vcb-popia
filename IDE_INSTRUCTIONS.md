# IDE Setup & AI Assistant Instructions for POPIA Compliance Platform

## 🤖 Instructions for AI Coding Assistants (Cursor, Copilot, etc.)

### Context Prompt for AI Assistants

```
You are working with a POPIA (Protection of Personal Information Act) Compliance Platform - 
a single-file React application built for South African businesses.

**Application Architecture:**
- Single HTML file (~2,800 lines)
- React 18 with Hooks (useState, useEffect, useRef, useMemo)
- Tailwind CSS for styling
- Lucide React for icons
- Chart.js for data visualization
- Anthropic Claude API integration for AI features

**Key Components:**
1. Dashboard - Overview with charts and quick actions
2. Assessment - 8-point compliance evaluation
3. Data Mapping - Data asset inventory (RoPA)
4. Vendor Management - Third-party operator tracking
5. Roadmap - Task management and progress tracking
6. Policy Generator - AI-powered document creation
7. AI Consultant - Chat interface with Claude
8. Reports - Analytics and export functionality

**State Management:**
- assessmentData: 8 compliance area scores (0-100)
- documents: Generated policies array
- dataAssets: Data inventory items
- vendors: Third-party operators
- roadmapItems: Compliance tasks
- actionItems: To-do list from assessments
- notifications: Toast notification queue

**API Integration:**
- Uses Anthropic API (Claude Sonnet 4)
- Endpoint: https://api.anthropic.com/v1/messages
- No API key required (handled backend)
- Model: claude-sonnet-4-20250514

**Important Conventions:**
- All styling uses Tailwind utility classes
- Icons from Lucide React library
- Color scheme: Blue (#3b82f6) and Purple (#8b5cf6) gradients
- Font: Space Grotesk (headings), Inter (body)
- Avoid centered layouts, purple overload, uniform rounded corners

**When making changes:**
1. Maintain the single-file architecture
2. Keep React Hooks patterns consistent
3. Use Tailwind classes (no custom CSS unless necessary)
4. Follow POPIA compliance requirements (reference sections)
5. Ensure mobile responsiveness
6. Add loading states for async operations
7. Include error handling with user-friendly messages
8. Update notification system for user feedback
9. Test AI API calls with proper error boundaries
10. Keep functions focused and modular
```

---

## 🛠️ IDE Setup Instructions

### 1. **Opening the File**

**VS Code / Cursor / WebStorm:**
```bash
# Simply open the HTML file
code popia-compliance-platform.html

# Or drag and drop into your IDE
```

### 2. **Running Locally**

**Option A: Live Server (Recommended)**
```bash
# VS Code Extension
# 1. Install "Live Server" extension
# 2. Right-click the HTML file
# 3. Select "Open with Live Server"
# 4. Opens at http://localhost:5500
```

**Option B: Python Simple Server**
```bash
# Navigate to the directory
cd /path/to/file

# Python 3
python -m http.server 8000

# Open browser to http://localhost:8000
```

**Option C: Node.js http-server**
```bash
# Install globally
npm install -g http-server

# Run in directory
http-server -p 8080

# Open http://localhost:8080
```

### 3. **IDE Extensions/Plugins to Install**

**VS Code:**
- Live Server (ritwickdey.liveserver)
- Tailwind CSS IntelliSense (bradlc.vscode-tailwindcss)
- ES7+ React/Redux/React-Native snippets
- Prettier - Code formatter
- JavaScript (ES6) code snippets

**Cursor (same as VS Code plus):**
- Claude integration is built-in

**WebStorm:**
- Has built-in dev server (right-click → Open in Browser)

---

## 📝 Making Modifications

### Common Customization Tasks

#### **1. Change Branding**
```javascript
// Find line ~1600 (header section)
<h1 className="text-3xl font-bold tracking-tight">YOUR COMPANY NAME</h1>
<p className="text-blue-100 text-sm mt-1">Your Tagline Here</p>
```

#### **2. Add New Module**
```javascript
// After line ~1335 (before return statement), add:

const YourNewModule = () => (
    <div className="fade-in space-y-6">
        <div className="bg-white p-6 rounded-xl card-shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900">Your Module</h2>
            {/* Your content */}
        </div>
    </div>
);

// Add to navigation array (line ~1625):
{ id: 'yourmodule', label: 'Your Module', icon: YourIcon },

// Add to main content render (line ~1645):
{activeTab === 'yourmodule' && <YourNewModule />}
```

#### **3. Modify AI Prompts**
```javascript
// Find the specific function (e.g., runComplianceAssessment line ~275)
const prompt = `Your enhanced prompt here...`;
```

#### **4. Change Color Scheme**
```javascript
// Find in <style> tag (line ~8):
.gradient-bg {
    background: linear-gradient(135deg, #YOUR_COLOR1 0%, #YOUR_COLOR2 100%);
}

// Update Tailwind classes throughout:
// Replace: bg-blue-600 with bg-your-color-600
// Replace: text-blue-600 with text-your-color-600
```

#### **5. Add New Data Fields**
```javascript
// In state initialization (line ~156):
const [dataAssets, setDataAssets] = useState([
    { 
        id: 1, 
        name: 'Database',
        // Add new fields here:
        newField: 'value',
        anotherField: 'value'
    }
]);

// Update UI to display (in DataMapping component):
<div>
    <div className="text-xs text-gray-500 uppercase mb-1">New Field</div>
    <div className="font-medium text-gray-900">{asset.newField}</div>
</div>
```

---

## 🧪 Testing & Debugging

### Browser Developer Tools
```javascript
// Add console logs for debugging:
console.log('Current state:', { assessmentData, complianceScore });

// Test AI API manually:
const testAI = async () => {
    const response = await callClaudeAPI('Test prompt');
    console.log('AI Response:', response);
};
```

### React DevTools
```bash
# Install React DevTools browser extension
# Chrome: https://chrome.google.com/webstore (search "React Developer Tools")
# Firefox: https://addons.mozilla.org (search "React DevTools")
```

---

## 🚀 Deployment Instructions

### Option 1: Direct Hosting (Simplest)
```bash
# Upload popia-compliance-platform.html to any web host
# Works immediately - just navigate to the URL
# Examples: Netlify, Vercel, GitHub Pages, AWS S3, Azure Static Web Apps
```

### Option 2: Netlify Drop
```bash
# 1. Go to https://app.netlify.com/drop
# 2. Drag and drop the HTML file
# 3. Get instant live URL
# 4. Free SSL, CDN, custom domain support
```

### Option 3: GitHub Pages
```bash
# 1. Create GitHub repository
git init
git add popia-compliance-platform.html
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/repo.git
git push -u origin main

# 2. Enable GitHub Pages in repo settings
# Settings → Pages → Source: main branch → Save

# 3. Access at https://username.github.io/repo/popia-compliance-platform.html
```

### Option 4: Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts - deploys in seconds
```

---

## 🔧 Advanced Modifications

### Extracting to Multi-File Structure

If you want to split into separate files:

```bash
# 1. Create project structure
mkdir popia-platform
cd popia-platform
npm init -y
npm install react react-dom

# 2. Create files:
# src/App.jsx - Main component
# src/components/Dashboard.jsx
# src/components/Assessment.jsx
# src/utils/api.js - AI API calls
# src/styles.css - Tailwind imports
# public/index.html - HTML shell
```

**Tell your IDE bot:**
```
Extract the POPIA platform from single HTML file to a proper React project structure:
- Move each component to separate .jsx files
- Extract utility functions to utils/ folder
- Create proper imports/exports
- Set up Vite or Create React App
- Keep all functionality identical
- Maintain Tailwind configuration
```

### Adding Authentication

```javascript
// Tell your IDE bot:
/*
Add Firebase Authentication to the POPIA platform:
1. Install Firebase SDK
2. Add login/signup forms
3. Protect routes - require auth for all tabs except landing
4. Store user data in Firebase Firestore
5. Link projects to user accounts
6. Add user profile management
*/
```

### Database Integration

```javascript
// Tell your IDE bot:
/*
Integrate Supabase as backend for POPIA platform:
1. Set up Supabase project
2. Create tables: users, organizations, assessments, documents, data_assets, vendors, roadmap_items
3. Replace localStorage with Supabase queries
4. Add real-time subscriptions for multi-user collaboration
5. Implement row-level security policies
6. Add file upload for document attachments
*/
```

---

## 📦 Adding Features

### Feature Request Template for AI Bot

```
Add [FEATURE NAME] to the POPIA Compliance Platform:

**What it should do:**
[Describe functionality]

**Where it should appear:**
[Which tab/component]

**User flow:**
1. User clicks...
2. System does...
3. Result is...

**Technical requirements:**
- State management: [new state needed]
- API calls: [if any]
- UI components: [what to show]
- Validation: [what to check]

**Maintain:**
- Single-file architecture (or specify if multi-file)
- Tailwind styling consistency
- Mobile responsiveness
- Error handling
- Loading states
- Notification feedback
```

### Example Feature Requests

**1. Add Email Reports**
```
Add email report functionality:
- New button in Reports tab "Email Report"
- Opens modal with email input
- Formats current report as HTML email
- Uses EmailJS or similar service
- Shows success notification
- Maintains styling consistency
```

**2. Add Calendar Integration**
```
Add Google Calendar sync for roadmap deadlines:
- OAuth2 Google authentication
- "Sync to Calendar" button in Roadmap
- Creates calendar events for all roadmap items
- Updates when progress changes
- Shows sync status indicator
```

**3. Add Team Collaboration**
```
Add multi-user collaboration:
- User roles (Admin, Editor, Viewer)
- Real-time updates using WebSockets
- Comments on action items
- @mentions in AI Consultant
- Activity log for audit trail
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue: AI not responding**
```javascript
// Check console for errors
// Verify API call is being made
// Check network tab for 401/403 errors
// Ensure API endpoint is correct
```

**Issue: Charts not rendering**
```javascript
// Chart.js might not be loaded
// Check line 16: <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
// Ensure canvas refs are properly set
// Check browser console for Chart.js errors
```

**Issue: Tailwind classes not working**
```javascript
// Ensure CDN is loaded
// Check line 15: <script src="https://cdn.tailwindcss.com"></script>
// Clear browser cache
// Check for typos in class names
```

**Issue: Icons not showing**
```javascript
// Lucide might not be loaded
// Check line 17: <script src="https://unpkg.com/lucide@latest"></script>
// Ensure icon names match Lucide library
// Use React.createElement for dynamic icons
```

---

## 📚 Learning Resources

### For Understanding the Code

**React Hooks:**
- https://react.dev/reference/react/hooks

**Tailwind CSS:**
- https://tailwindcss.com/docs

**Anthropic API:**
- https://docs.anthropic.com/claude/reference/messages_post

**POPIA Compliance:**
- https://popia.co.za
- Information Regulator: https://www.justice.gov.za/inforeg/

### For AI Assistants

**Cursor AI:**
- Use Cmd+K (Mac) or Ctrl+K (Windows) for inline edits
- Use Cmd+L for chat
- Reference specific line numbers in requests

**GitHub Copilot:**
- Write comments describing what you want
- Accept suggestions with Tab
- Use Copilot Chat for explanations

---

## 🎯 Project Management for AI Bot

### Task Breakdown Format

```markdown
# Task: [Feature Name]

## Subtasks:
1. [ ] Update state management (add new useState)
2. [ ] Create new component UI
3. [ ] Add API integration
4. [ ] Implement error handling
5. [ ] Add loading states
6. [ ] Update navigation
7. [ ] Add notifications
8. [ ] Test on mobile
9. [ ] Update documentation

## Files to modify:
- popia-compliance-platform.html (lines XXX-XXX)

## Dependencies:
- None (or list any new libraries)

## Testing checklist:
- [ ] Component renders correctly
- [ ] API calls work
- [ ] Errors handled gracefully
- [ ] Mobile responsive
- [ ] Accessibility checked
```

---

## 🚦 Best Practices

### Before Making Changes
1. **Backup the file** - Copy to .bak or commit to git
2. **Test in dev** - Use local server, not production
3. **Check browser console** - Watch for errors
4. **Test on mobile** - Use dev tools responsive mode

### When Working with AI Assistant
1. **Be specific** - "Add X to line 500" vs "add a button"
2. **Provide context** - Show surrounding code
3. **Request explanations** - Ask "why" not just "how"
4. **Iterate gradually** - Small changes, test, repeat
5. **Review suggestions** - Don't blindly accept all code

### Code Quality
1. **Keep functions small** - Max 50 lines
2. **Use meaningful names** - `generateComplianceReport` not `doStuff`
3. **Add comments** - Especially for complex AI prompts
4. **Handle errors** - Always have try/catch for async
5. **Maintain consistency** - Follow existing patterns

---

## 📞 Support Commands for AI Bot

Quick commands to paste to your AI assistant:

```
"Explain what the [FUNCTION_NAME] function does"
"Refactor [COMPONENT_NAME] to be more efficient"
"Add TypeScript types to the entire application"
"Convert this to use React Context for state management"
"Add unit tests using Jest and React Testing Library"
"Improve accessibility - add ARIA labels and keyboard navigation"
"Optimize performance - memoize expensive calculations"
"Add dark mode support with toggle"
"Extract inline styles to Tailwind config"
"Document all functions with JSDoc comments"
```

---

**Version**: 2.0
**Last Updated**: October 24, 2025
**Compatible IDEs**: VS Code, Cursor, WebStorm, Any text editor
**Deployment**: Zero-config - works as single HTML file
