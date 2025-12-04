import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface CodeContext {
  filename?: string;
  language?: string;
  selectedCode?: string;
  fullContent?: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  context?: CodeContext;
  stream?: boolean;
}

export interface CompletionRequest {
  prefix: string;
  suffix: string;
  language: string;
  filename: string;
  maxTokens?: number;
}

export interface TransformRequest {
  code: string;
  instruction: string;
  language: string;
  context?: string;
}

// System prompt for chat
const CHAT_SYSTEM_PROMPT = `You are an expert programming assistant integrated into a code editor called HarshaX.
You help developers write, understand, debug, and improve code.

Guidelines:
- When providing code, use markdown code blocks with language identifiers
- Be concise but thorough
- Explain your reasoning when helpful
- If you're unsure about something, say so
- When fixing bugs, explain what was wrong and why your fix works
- Suggest best practices and improvements when relevant`;

// Build context message
function buildContextMessage(context?: CodeContext): string {
  if (!context) return '';

  let contextMsg = '';
  
  if (context.filename) {
    contextMsg += `Current file: ${context.filename}\n`;
  }
  
  if (context.language) {
    contextMsg += `Language: ${context.language}\n`;
  }
  
  if (context.selectedCode) {
    contextMsg += `\nSelected code:\n\`\`\`${context.language || ''}\n${context.selectedCode}\n\`\`\`\n`;
  }
  
  return contextMsg;
}

// Chat completion with streaming
export async function* streamChatCompletion(request: ChatRequest): AsyncGenerator<string> {
  const contextMessage = buildContextMessage(request.context);
  
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
  ];

  if (contextMessage) {
    messages.push({ role: 'system', content: `Context:\n${contextMessage}` });
  }

  messages.push(...request.messages.map(m => ({
    role: m.role as 'user' | 'assistant' | 'system',
    content: m.content,
  })));

  const stream = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 4096,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}

// Non-streaming chat completion
export async function chatCompletion(request: ChatRequest): Promise<string> {
  const contextMessage = buildContextMessage(request.context);
  
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
  ];

  if (contextMessage) {
    messages.push({ role: 'system', content: `Context:\n${contextMessage}` });
  }

  messages.push(...request.messages.map(m => ({
    role: m.role as 'user' | 'assistant' | 'system',
    content: m.content,
  })));

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages,
    temperature: 0.7,
    max_tokens: 4096,
  });

  return response.choices[0]?.message?.content || '';
}

// Inline code completion
export async function codeCompletion(request: CompletionRequest): Promise<string> {
  const prompt = `Complete the following ${request.language} code. Only provide the completion, no explanation or markdown.

File: ${request.filename}

${request.prefix}<CURSOR>${request.suffix}

Completion:`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: 'You are a code completion assistant. Provide only the code that should be inserted at the cursor position. Do not include any explanation, markdown formatting, or the existing code. Just the completion.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.2,
    max_tokens: request.maxTokens || 150,
    stop: ['\n\n', '```'],
  });

  return response.choices[0]?.message?.content?.trim() || '';
}

// Code transformation
export async function transformCode(request: TransformRequest): Promise<{ transformedCode: string; explanation?: string }> {
  const prompt = `Transform the following ${request.language} code according to this instruction: ${request.instruction}

Original code:
\`\`\`${request.language}
${request.code}
\`\`\`

${request.context ? `Additional context:\n${request.context}\n` : ''}

Provide only the transformed code without any explanation. Do not include markdown code block markers.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a code transformation assistant. Transform code according to the given instruction. Provide only the transformed code without explanation or markdown formatting.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 4096,
  });

  const transformedCode = response.choices[0]?.message?.content?.trim() || '';
  
  // Clean up any accidental markdown formatting
  const cleaned = transformedCode
    .replace(/^```[\w]*\n?/, '')
    .replace(/\n?```$/, '')
    .trim();

  return { transformedCode: cleaned };
}
