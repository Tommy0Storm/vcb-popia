import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const MCP_SERVERS = {
  investec: {
    name: 'Investec SA Private Banking',
    command: 'npx',
    args: ['-y', '@acambitsis/mcp-investec-sapb-simple'],
    env: { INVESTEC_CLIENT_ID: '', INVESTEC_SECRET: '' }
  },
  mpesa: {
    name: 'M-Pesa',
    command: 'npx',
    args: ['-y', 'daraja-mcp'],
    env: { MPESA_CONSUMER_KEY: '', MPESA_CONSUMER_SECRET: '' }
  },
  stripe: {
    name: 'Stripe',
    command: 'npx',
    args: ['-y', 'mcp-stripe'],
    env: { STRIPE_API_KEY: '' }
  },
  paypal: {
    name: 'PayPal',
    command: 'npx',
    args: ['-y', '@paypal/agent-toolkit'],
    env: { PAYPAL_CLIENT_ID: '', PAYPAL_SECRET: '' }
  },
  erpnext: {
    name: 'ERPNext',
    command: 'npx',
    args: ['-y', 'erpnext-mcp-server'],
    env: { ERPNEXT_URL: '', ERPNEXT_API_KEY: '', ERPNEXT_API_SECRET: '' }
  },
  odoo: {
    name: 'Odoo',
    command: 'npx',
    args: ['-y', 'mcp-to-odoo'],
    env: { ODOO_URL: '', ODOO_DB: '', ODOO_USERNAME: '', ODOO_PASSWORD: '' }
  },
  dynamics365: {
    name: 'Microsoft Dynamics 365',
    command: 'npx',
    args: ['-y', 'mcp-dynamics365-server'],
    env: { DYNAMICS_URL: '', DYNAMICS_CLIENT_ID: '', DYNAMICS_CLIENT_SECRET: '' }
  },
  xero: {
    name: 'Xero',
    command: 'npx',
    args: ['-y', 'xero-mcp'],
    env: { XERO_CLIENT_ID: '', XERO_CLIENT_SECRET: '' }
  },
  teamtailor: {
    name: 'Teamtailor',
    command: 'npx',
    args: ['-y', 'mcp-teamtailor'],
    env: { TEAMTAILOR_API_KEY: '' }
  },
  shopify: {
    name: 'Shopify',
    command: 'npx',
    args: ['-y', 'mcp-shopify'],
    env: { SHOPIFY_STORE_URL: '', SHOPIFY_ACCESS_TOKEN: '' }
  },
  woocommerce: {
    name: 'WooCommerce',
    command: 'npx',
    args: ['-y', 'woocommerce-mcp-server'],
    env: { WC_URL: '', WC_CONSUMER_KEY: '', WC_CONSUMER_SECRET: '' }
  }
};

class MCPIntegration {
  constructor(serverId) {
    this.serverId = serverId;
    this.config = MCP_SERVERS[serverId];
    this.client = null;
    this.transport = null;
  }

  async connect(credentials) {
    const env = { ...process.env, ...this.config.env };
    Object.keys(credentials).forEach(key => {
      env[key] = credentials[key];
    });

    this.transport = new StdioClientTransport({
      command: this.config.command,
      args: this.config.args,
      env
    });

    this.client = new Client({
      name: 'popia-compliance-platform',
      version: '1.0.0'
    }, {
      capabilities: {}
    });

    await this.client.connect(this.transport);
    return this.client;
  }

  async listTools() {
    if (!this.client) throw new Error('Not connected');
    return await this.client.listTools();
  }

  async callTool(name, args) {
    if (!this.client) throw new Error('Not connected');
    return await this.client.callTool({ name, arguments: args });
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.transport = null;
    }
  }
}

export async function extractDataFromMCP(serverId, credentials, toolName, toolArgs) {
  const integration = new MCPIntegration(serverId);
  try {
    await integration.connect(credentials);
    const result = await integration.callTool(toolName, toolArgs);
    await integration.disconnect();
    return result;
  } catch (error) {
    await integration.disconnect();
    throw error;
  }
}

export function getAvailableServers() {
  return Object.keys(MCP_SERVERS).map(id => ({
    id,
    name: MCP_SERVERS[id].name,
    requiredCredentials: Object.keys(MCP_SERVERS[id].env)
  }));
}

export { MCP_SERVERS, MCPIntegration };
