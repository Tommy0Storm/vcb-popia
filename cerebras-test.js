import Cerebras from '@cerebras/cerebras_cloud_sdk';
import 'dotenv/config';

const client = new Cerebras({
  apiKey: process.env['CEREBRAS_API_KEY'],
});

async function main() {
  const completionCreateResponse = await client.chat.completions.create({
    messages: [{ role: 'user', content: 'Hello!' }],
    model: 'llama-4-scout-17b-16e-instruct',
  });

  console.log(completionCreateResponse);
}
main();
