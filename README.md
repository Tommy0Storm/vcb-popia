# VCB-POPIA - Premium POPIA Compliance Platform

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Premium](https://img.shields.io/badge/edition-PREMIUM-gold.svg)

Ultra-premium POPIA (Protection of Personal Information Act) compliance platform for South African organizations with AI-powered automation and MCP integrations.

## ✨ Features

### 🎯 Core Compliance
- **8-Area Assessment**: Data Inventory, Policies, Security, Consent, Rights, Breach Response, Training, Vendors
- **AI-Powered Analysis**: Cerebras AI integration for compliance guidance
- **Real-time Scoring**: Live compliance score tracking
- **Action Items**: Automated task generation with priority levels
- **Roadmap Planning**: Timeline-based compliance implementation

### 🤖 AI Capabilities
- **Policy Generator**: Auto-generate POPIA-compliant policies
- **Risk Analysis**: AI-driven risk assessment and mitigation
- **Safeguards Analysis**: Legal and technical safeguards evaluation
- **AI Consultant**: Chat interface for compliance questions
- **Content Modification**: AI-powered document editing

### 🔌 MCP Integrations (11 Systems)
**Financial/Banking**
- Investec SA Private Banking
- M-Pesa
- Stripe
- PayPal

**ERP Systems**
- ERPNext
- Odoo
- Microsoft Dynamics 365

**Accounting**
- Xero

**HR**
- Teamtailor

**E-commerce**
- Shopify
- WooCommerce

### 💎 Premium Design
- **Dark Luxury Theme**: Glassmorphism with gradient effects
- **Animated Backgrounds**: Floating blobs and grid overlays
- **3D Interactions**: Hover effects with scale and glow
- **Premium Typography**: Playfair Display + Inter fonts
- **Micro-animations**: Ripple effects, floating icons, shine effects
- **Markdown Rendering**: Rich text display with Arial font

### 📊 Data Management
- **Data Asset Inventory**: Comprehensive PII mapping
- **Vendor Management**: Third-party risk assessment
- **Auto-Scan**: AI-powered data discovery
- **DPIA Tracking**: Data Protection Impact Assessments
- **Export Reports**: JSON/TXT downloads with preview

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/vcb-popia.git
cd vcb-popia

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your API keys

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build-css
npm run build-js
```

## 🔧 Configuration

### Environment Variables

Create `.env` file:

```env
# Cerebras AI
CEREBRAS_API_KEY=your_key

# Financial Systems
INVESTEC_CLIENT_ID=your_id
INVESTEC_SECRET=your_secret
STRIPE_API_KEY=your_key

# ERP Systems
ERPNEXT_URL=https://your-instance.erpnext.com
ERPNEXT_API_KEY=your_key
ODOO_URL=https://your-instance.odoo.com
ODOO_USERNAME=your_username

# Accounting
XERO_CLIENT_ID=your_id
XERO_CLIENT_SECRET=your_secret

# See .env.example for complete list
```

## 📖 Usage

### 1. Run Compliance Assessment
Navigate to **Assessment** tab → Click **Start Assessment**

### 2. Generate Policies
Go to **Policies** tab → Select policy type → Click to generate

### 3. Configure MCP Integrations
**Data Mapping** tab → **MCP Integrations** → Toggle systems → **Scan Now**

### 4. AI Consultant
**AI Consultant** tab → Ask compliance questions → Get expert guidance

### 5. Export Reports
**Reports** tab → **Export Full Report** → Preview → Edit → Download

## 🎨 Premium Features

- **Glassmorphism UI**: Frosted glass effects with backdrop blur
- **Gradient Animations**: Smooth color transitions
- **Luxury Hover States**: 3D lift with glow effects
- **Premium Spinners**: Gradient loading indicators
- **Badge Glow**: Pulsing notification badges
- **Ripple Effects**: Material design interactions
- **Floating Icons**: Subtle animation on icons
- **Card Shine**: Animated light sweep
- **Markdown Support**: Rich text rendering
- **Editable Previews**: Modify content before download

## 📁 Project Structure

```
vcb-popia/
├── src/
│   ├── popia-app.jsx           # Main React application
│   ├── mcp-integrations.js     # MCP client wrapper
│   ├── mcp-data-reader.js      # Data extraction functions
│   ├── premium-styles.css      # Premium UI styles
│   └── input.css               # Tailwind input
├── dist/
│   ├── popia-app.js            # Compiled JavaScript
│   └── output.css              # Compiled CSS
├── docs/
│   ├── MCP-INTEGRATION-GUIDE.md
│   ├── MCP-SETUP-SUMMARY.md
│   └── PREMIUM-FEATURES.md
├── popia-compliance-platform.html
├── package.json
├── tailwind.config.js
└── build-js.js
```

## 🧪 Testing

```bash
# Test MCP integrations
npm run test-mcp

# Run development server
npm run dev
```

## 📚 Documentation

- [MCP Integration Guide](./MCP-INTEGRATION-GUIDE.md)
- [Setup Summary](./MCP-SETUP-SUMMARY.md)
- [Premium Features](./PREMIUM-FEATURES.md)

## 🛠️ Tech Stack

- **Frontend**: React 18, Tailwind CSS
- **AI**: Cerebras AI (llama-4-scout-17b-16e-instruct)
- **MCP**: Model Context Protocol SDK
- **Charts**: Chart.js
- **Icons**: Lucide Icons
- **Build**: Babel, PostCSS

## 🔒 Security

- All credentials stored in `.env` (gitignored)
- MCP servers run locally via npx
- No external data transmission
- Read-only API access recommended
- Audit trail logging

## 📄 License

MIT License - See [LICENSE](./LICENSE) file

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

## 💬 Support

- Issues: [GitHub Issues](https://github.com/YOUR_USERNAME/vcb-popia/issues)
- Discussions: [GitHub Discussions](https://github.com/YOUR_USERNAME/vcb-popia/discussions)

## 🌟 Acknowledgments

- POPIA Act (South Africa)
- Cerebras AI
- Model Context Protocol
- React Community
- Tailwind CSS

---

**VCB-POPIA** - Premium POPIA Compliance Platform v2.0.0

Built with ❤️ for South African organizations
