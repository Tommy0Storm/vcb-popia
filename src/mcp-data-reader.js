import { extractDataFromMCP } from './mcp-integrations.js';

export async function scanInvestecAccounts(credentials) {
  return await extractDataFromMCP('investec', credentials, 'get_accounts', {});
}

export async function scanMPesaTransactions(credentials, params) {
  return await extractDataFromMCP('mpesa', credentials, 'get_transactions', params);
}

export async function scanStripeCustomers(credentials) {
  return await extractDataFromMCP('stripe', credentials, 'list_customers', {});
}

export async function scanPayPalTransactions(credentials, params) {
  return await extractDataFromMCP('paypal', credentials, 'get_transactions', params);
}

export async function scanERPNextData(credentials, doctype) {
  return await extractDataFromMCP('erpnext', credentials, 'get_list', { doctype });
}

export async function scanOdooContacts(credentials) {
  return await extractDataFromMCP('odoo', credentials, 'search_read', { 
    model: 'res.partner', 
    fields: ['name', 'email', 'phone'] 
  });
}

export async function scanDynamics365Accounts(credentials) {
  return await extractDataFromMCP('dynamics365', credentials, 'get_accounts', {});
}

export async function scanXeroContacts(credentials) {
  return await extractDataFromMCP('xero', credentials, 'get_contacts', {});
}

export async function scanTeamtailorCandidates(credentials) {
  return await extractDataFromMCP('teamtailor', credentials, 'get_candidates', {});
}

export async function scanShopifyCustomers(credentials) {
  return await extractDataFromMCP('shopify', credentials, 'get_customers', {});
}

export async function scanWooCommerceCustomers(credentials) {
  return await extractDataFromMCP('woocommerce', credentials, 'list_customers', {});
}

export async function detectPIIFromMCP(serverId, credentials) {
  const piiData = [];
  
  const scanners = {
    investec: async () => {
      const accounts = await scanInvestecAccounts(credentials);
      return accounts.map(acc => ({
        source: 'Investec',
        type: 'Financial Account',
        data: { accountNumber: acc.accountNumber, name: acc.accountName }
      }));
    },
    stripe: async () => {
      const customers = await scanStripeCustomers(credentials);
      return customers.map(c => ({
        source: 'Stripe',
        type: 'Customer',
        data: { email: c.email, name: c.name }
      }));
    },
    erpnext: async () => {
      const customers = await scanERPNextData(credentials, 'Customer');
      return customers.map(c => ({
        source: 'ERPNext',
        type: 'Customer',
        data: { name: c.customer_name, email: c.email_id }
      }));
    },
    odoo: async () => {
      const contacts = await scanOdooContacts(credentials);
      return contacts.map(c => ({
        source: 'Odoo',
        type: 'Contact',
        data: { name: c.name, email: c.email, phone: c.phone }
      }));
    },
    xero: async () => {
      const contacts = await scanXeroContacts(credentials);
      return contacts.map(c => ({
        source: 'Xero',
        type: 'Contact',
        data: { name: c.Name, email: c.EmailAddress }
      }));
    },
    shopify: async () => {
      const customers = await scanShopifyCustomers(credentials);
      return customers.map(c => ({
        source: 'Shopify',
        type: 'Customer',
        data: { email: c.email, name: `${c.first_name} ${c.last_name}` }
      }));
    }
  };

  if (scanners[serverId]) {
    try {
      return await scanners[serverId]();
    } catch (error) {
      console.error(`Error scanning ${serverId}:`, error);
      return [];
    }
  }
  
  return piiData;
}
