# MCP Server Integration Guide for POPIA Compliance

## Overview
This guide explains how to integrate MCP (Model Context Protocol) servers for automated data extraction from South African financial, ERP, HR, and e-commerce systems.

## Supported MCP Servers

### Financial/Banking
1. **Investec SA Private Banking** (`investec`)
   - Package: `@acambitsis/mcp-investec-sapb-simple`
   - Credentials: `INVESTEC_CLIENT_ID`, `INVESTEC_SECRET`
   - Use Case: Extract account data, transactions

2. **M-Pesa** (`mpesa`)
   - Package: `daraja-mcp`
   - Credentials: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`
   - Use Case: Payment transaction data

3. **Stripe** (`stripe`)
   - Package: `mcp-stripe`
   - Credentials: `STRIPE_API_KEY`
   - Use Case: Customer payment data

4. **PayPal** (`paypal`)
   - Package: `@paypal/agent-toolkit`
   - Credentials: `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`
   - Use Case: Transaction history

### ERP Systems
5. **ERPNext** (`erpnext`)
   - Package: `erpnext-mcp-server`
   - Credentials: `ERPNEXT_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET`
   - Use Case: Customer, employee, vendor data

6. **Odoo** (`odoo`)
   - Package: `mcp-to-odoo`
   - Credentials: `ODOO_URL`, `ODOO_DB`, `ODOO_USERNAME`, `ODOO_PASSWORD`
   - Use Case: CRM, HR, accounting data

7. **Microsoft Dynamics 365** (`dynamics365`)
   - Package: `mcp-dynamics365-server`
   - Credentials: `DYNAMICS_URL`, `DYNAMICS_CLIENT_ID`, `DYNAMICS_CLIENT_SECRET`
   - Use Case: Enterprise data extraction

### Accounting
8. **Xero** (`xero`)
   - Package: `xero-mcp`
   - Credentials: `XERO_CLIENT_ID`, `XERO_CLIENT_SECRET`
   - Use Case: Financial records, contacts

### HR Systems
9. **Teamtailor** (`teamtailor`)
   - Package: `mcp-teamtailor`
   - Credentials: `TEAMTAILOR_API_KEY`
   - Use Case: Candidate data

### E-commerce
10. **Shopify** (`shopify`)
    - Package: `mcp-shopify`
    - Credentials: `SHOPIFY_STORE_URL`, `SHOPIFY_ACCESS_TOKEN`
    - Use Case: Customer orders, data

11. **WooCommerce** (`woocommerce`)
    - Package: `woocommerce-mcp-server`
    - Credentials: `WC_URL`, `WC_CONSUMER_KEY`, `WC_CONSUMER_SECRET`
    - Use Case: E-commerce customer data

## Setup Instructions

### 1. Environment Configuration
Create a `.env` file with your credentials:

```env
# Cerebras AI (already configured)
CEREBRAS_API_KEY=csk-52mefvfhjw8fpt8nw9hwh5r5dxc8k993vk68rxe4364v2wfc

# Investec SA
INVESTEC_CLIENT_ID=your_client_id
INVESTEC_SECRET=your_secret

# M-Pesa
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret

# Stripe
STRIPE_API_KEY=sk_test_your_key

# PayPal
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_SECRET=your_secret

# ERPNext
ERPNEXT_URL=https://your-instance.erpnext.com
ERPNEXT_API_KEY=your_api_key
ERPNEXT_API_SECRET=your_api_secret

# Odoo
ODOO_URL=https://your-instance.odoo.com
ODOO_DB=your_database
ODOO_USERNAME=your_username
ODOO_PASSWORD=your_password

# Dynamics 365
DYNAMICS_URL=https://your-org.crm.dynamics.com
DYNAMICS_CLIENT_ID=your_client_id
DYNAMICS_CLIENT_SECRET=your_secret

# Xero
XERO_CLIENT_ID=your_client_id
XERO_CLIENT_SECRET=your_secret

# Teamtailor
TEAMTAILOR_API_KEY=your_api_key

# Shopify
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_token

# WooCommerce
WC_URL=https://your-store.com
WC_CONSUMER_KEY=ck_your_key
WC_CONSUMER_SECRET=cs_your_secret
```

### 2. Usage in Application

#### Enable MCP Integration
1. Navigate to **Data Mapping** tab
2. Click **MCP Integrations** button
3. Toggle ON the systems you want to scan
4. Click **Scan Now** for each enabled system

#### Programmatic Usage

```javascript
import { extractDataFromMCP, detectPIIFromMCP } from './src/mcp-data-reader.js';

// Scan Investec accounts
const credentials = {
  INVESTEC_CLIENT_ID: 'your_id',
  INVESTEC_SECRET: 'your_secret'
};

const accounts = await extractDataFromMCP('investec', credentials, 'get_accounts', {});

// Auto-detect PII from all enabled systems
const piiData = await detectPIIFromMCP('investec', credentials);
```

### 3. Testing MCP Servers

Test individual servers before production use:

```bash
# Test Investec
npx -y @acambitsis/mcp-investec-sapb-simple

# Test Stripe
npx -y mcp-stripe

# Test ERPNext
npx -y erpnext-mcp-server
```

## Data Extraction Flow

1. **User enables MCP server** in UI
2. **Credentials loaded** from environment variables
3. **MCP client connects** to server via stdio transport
4. **Tools listed** from server
5. **Data extracted** using appropriate tool
6. **PII detected** and categorized
7. **Results displayed** in Data Mapping tab

## Security Considerations

- ✅ All credentials stored in `.env` (gitignored)
- ✅ MCP servers run locally via npx
- ✅ No credentials sent to external services
- ✅ Data processed locally
- ⚠️ Ensure `.env` is never committed to git
- ⚠️ Use read-only API keys where possible
- ⚠️ Regularly rotate credentials

## Troubleshooting

### Server Not Found
```bash
# Clear npm cache
npm cache clean --force

# Reinstall MCP SDK
npm install @modelcontextprotocol/sdk
```

### Connection Timeout
- Check network connectivity
- Verify API credentials
- Ensure API endpoints are accessible

### Permission Errors
- Verify API key has required permissions
- Check rate limits
- Review API documentation

## POPIA Compliance Notes

When extracting data via MCP servers:

1. **Purpose Limitation**: Only extract data necessary for compliance assessment
2. **Data Minimization**: Request minimal fields required
3. **Security**: Use encrypted connections (HTTPS)
4. **Retention**: Delete extracted data after assessment
5. **Consent**: Ensure you have authority to access systems
6. **Audit Trail**: Log all data extraction activities

## Next Steps

1. Configure credentials for your systems
2. Test each MCP server individually
3. Enable servers in the UI
4. Run initial data scan
5. Review extracted PII data
6. Generate compliance reports

## Support

For issues with specific MCP servers, refer to their GitHub repositories:
- Investec: https://github.com/acambitsis/mcp-investec-sapb-simple
- Stripe: Search "mcp-stripe" on GitHub
- ERPNext: Search "erpnext-mcp-server" on GitHub
- Odoo: https://github.com/Willval117/mcp-to-odoo
- Xero: https://github.com/john-zhang-dev/xero-mcp

## Version History

- v1.0.0 (2025-01-XX): Initial MCP integration
  - 11 MCP servers supported
  - Auto-scan functionality
  - PII detection
  - UI integration
