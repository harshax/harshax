import { Router, Request, Response } from 'express';
import { streamChatCompletion, chatCompletion, codeCompletion, transformCode, ChatRequest, CompletionRequest, TransformRequest } from '../services/openai.js';

export const aiRouter = Router();

// Chat endpoint with streaming support
aiRouter.post('/chat', async (req: Request, res: Response) => {
  try {
    const { messages, context, stream = true } = req.body as ChatRequest & { stream?: boolean };

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    if (stream) {
      // Set up SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      try {
        for await (const chunk of streamChatCompletion({ messages, context })) {
          res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
      } catch (error) {
        console.error('Streaming error:', error);
        res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
      }
      
      res.end();
    } else {
      // Non-streaming response
      const response = await chatCompletion({ messages, context });
      res.json({ content: response });
    }
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Code completion endpoint
aiRouter.post('/complete', async (req: Request, res: Response) => {
  try {
    const { prefix, suffix, language, filename, maxTokens } = req.body as CompletionRequest;

    if (!prefix || !language || !filename) {
      return res.status(400).json({ error: 'prefix, language, and filename are required' });
    }

    const completion = await codeCompletion({
      prefix,
      suffix: suffix || '',
      language,
      filename,
      maxTokens,
    });

    res.json({ completion });
  } catch (error) {
    console.error('Completion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Code transformation endpoint
aiRouter.post('/transform', async (req: Request, res: Response) => {
  try {
    const { code, instruction, language, context } = req.body as TransformRequest;

    if (!code || !instruction || !language) {
      return res.status(400).json({ error: 'code, instruction, and language are required' });
    }

    const result = await transformCode({ code, instruction, language, context });
    res.json(result);
  } catch (error) {
    console.error('Transform error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
