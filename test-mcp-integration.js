import { MCPIntegration, getAvailableServers } from './src/mcp-integrations.js';
import dotenv from 'dotenv';

dotenv.config();

async function testMCPServers() {
  console.log('🔍 Testing MCP Server Integrations\n');
  
  const servers = getAvailableServers();
  console.log(`Found ${servers.length} available MCP servers:\n`);
  
  servers.forEach(server => {
    console.log(`📦 ${server.name} (${server.id})`);
    console.log(`   Required credentials: ${server.requiredCredentials.join(', ')}`);
    console.log('');
  });

  // Test Investec (if credentials available)
  if (process.env.INVESTEC_CLIENT_ID && process.env.INVESTEC_SECRET) {
    console.log('\n🏦 Testing Investec SA Private Banking...');
    try {
      const investec = new MCPIntegration('investec');
      await investec.connect({
        INVESTEC_CLIENT_ID: process.env.INVESTEC_CLIENT_ID,
        INVESTEC_SECRET: process.env.INVESTEC_SECRET
      });
      
      const tools = await investec.listTools();
      console.log(`✅ Connected! Available tools: ${tools.tools.map(t => t.name).join(', ')}`);
      
      await investec.disconnect();
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  } else {
    console.log('\n⚠️  Investec credentials not found in .env');
  }

  // Test Stripe (if credentials available)
  if (process.env.STRIPE_API_KEY) {
    console.log('\n💳 Testing Stripe...');
    try {
      const stripe = new MCPIntegration('stripe');
      await stripe.connect({
        STRIPE_API_KEY: process.env.STRIPE_API_KEY
      });
      
      const tools = await stripe.listTools();
      console.log(`✅ Connected! Available tools: ${tools.tools.map(t => t.name).join(', ')}`);
      
      await stripe.disconnect();
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  } else {
    console.log('\n⚠️  Stripe credentials not found in .env');
  }

  // Test ERPNext (if credentials available)
  if (process.env.ERPNEXT_URL && process.env.ERPNEXT_API_KEY) {
    console.log('\n🏢 Testing ERPNext...');
    try {
      const erpnext = new MCPIntegration('erpnext');
      await erpnext.connect({
        ERPNEXT_URL: process.env.ERPNEXT_URL,
        ERPNEXT_API_KEY: process.env.ERPNEXT_API_KEY,
        ERPNEXT_API_SECRET: process.env.ERPNEXT_API_SECRET
      });
      
      const tools = await erpnext.listTools();
      console.log(`✅ Connected! Available tools: ${tools.tools.map(t => t.name).join(', ')}`);
      
      await erpnext.disconnect();
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
  } else {
    console.log('\n⚠️  ERPNext credentials not found in .env');
  }

  console.log('\n✨ Test complete!\n');
  console.log('📝 Next steps:');
  console.log('   1. Add credentials to .env file');
  console.log('   2. Enable MCP servers in the UI (Data Mapping > MCP Integrations)');
  console.log('   3. Click "Scan Now" to extract data');
  console.log('   4. Review extracted PII in Data Asset Inventory\n');
}

testMCPServers().catch(console.error);
