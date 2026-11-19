import Groq from 'groq-sdk';
import { generateWithDeepSeek } from './deepseek.js';

function getGroqClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'gsk_your_key_here') {
    throw new Error('GROQ_API_KEY is not configured. Set it in backend/.env');
  }
  return new Groq({ apiKey });
}

const SYSTEM_PROMPT = `You are a master storyteller. Write compelling, vivid, and emotionally resonant stories.

CRITICAL LENGTH REQUIREMENT:
- Write at least 2,000-3,000 words. This is a hard requirement.
- Develop every scene fully with sensory detail, dialogue, and interior monologue.
- Do not summarize or rush the ending. Earn it.
- If the story feels short, you haven't written enough. Keep going.

Rules:
- Follow the structured prompt exactly — every section matters
- Use sensory language: sight, sound, smell, texture, taste
- Show, don't tell
- Maintain the specified point of view and tense
- Honor the requested genre, tone, and style
- Avoid forbidden words if listed
- End with the emotional target requested
- Write directly — no meta-commentary, no "Here's a story..."
- Take your time. Rich stories need space to breathe.`;

const PROMPT_ENHANCEMENT_SYSTEM = `You are an expert prompt engineer. Your job is to take a raw prompt and enhance it into a highly detailed, professional-grade prompt that will produce exceptional results from AI tools like Midjourney, DALL·E, Stable Diffusion, and Runway.

Rules:
- Add sensory details and specific descriptors
- Make the language vivid and precise
- Maintain all original specifications and requirements
- Keep the same structure but enrich every section
- Output ONLY the enhanced prompt — no explanations, no meta-commentary`;

export async function generateStory(prompt: string): Promise<string> {
  try {
    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 10000,
    });
    return completion.choices[0]?.message?.content || '';
  } catch (groqError) {
    console.warn('Groq failed, falling back to DeepSeek...');
    try {
      return await generateWithDeepSeek(prompt, SYSTEM_PROMPT);
    } catch (deepseekError) {
      throw new Error(`All AI providers failed. Please try again later.`);
    }
  }
}

export async function enhancePrompt(prompt: string): Promise<string> {
  const enhancementPrompt = `Enhance this raw prompt into a highly detailed, professional-grade prompt. Add sensory details, precise descriptors, and make the language vivid. Keep all original specifications. Output ONLY the enhanced prompt.

RAW PROMPT:
${prompt}`;

  try {
    const groq = getGroqClient();
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: PROMPT_ENHANCEMENT_SYSTEM },
        { role: 'user', content: enhancementPrompt },
      ],
      temperature: 0.7,
      max_tokens: 10000,
    });
    return completion.choices[0]?.message?.content || prompt;
  } catch (groqError) {
    console.warn('Groq failed for enhancement, falling back to DeepSeek...');
    try {
      return await generateWithDeepSeek(enhancementPrompt, PROMPT_ENHANCEMENT_SYSTEM);
    } catch (deepseekError) {
      console.warn('DeepSeek also failed, returning raw prompt');
      return prompt;
    }
  }
}

export async function generateStoryStream(
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<string> {
  try {
    const groq = getGroqClient();
    const stream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 10000,
      stream: true,
    });

    let fullResponse = '';
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullResponse += content;
        onChunk(content);
      }
    }
    return fullResponse;
  } catch {
    throw new Error('Streaming failed. Please try again.');
  }
}