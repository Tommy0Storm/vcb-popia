import Cerebras from '@cerebras/cerebras_cloud_sdk';

const client = new Cerebras({
  apiKey: 'csk-52mefvfhjw8fpt8nw9hwh5r5dxc8k993vk68rxe4364v2wfc',
});

export async function callCerebrasAPI(prompt, systemPrompt = '') {
  try {
    const response = await client.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt || 'You are a POPIA compliance expert.' },
        { role: 'user', content: prompt }
      ],
      model: 'llama-4-scout-17b-16e-instruct',
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Cerebras API Error:', error);
    throw error;
  }
}
