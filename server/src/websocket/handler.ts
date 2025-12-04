import { WebSocketServer, WebSocket } from 'ws';
import { streamChatCompletion, codeCompletion, transformCode, ChatRequest, CompletionRequest, TransformRequest } from '../services/openai.js';

interface WSMessage {
  type: 'chat' | 'complete' | 'transform';
  requestId: string;
  payload: ChatRequest | CompletionRequest | TransformRequest;
}

interface WSResponse {
  type: 'token' | 'complete' | 'error';
  requestId: string;
  payload: string | { error: string } | { completion?: string; transformedCode?: string };
}

function sendMessage(ws: WebSocket, response: WSResponse) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(response));
  }
}

export function setupWebSocket(wss: WebSocketServer) {
  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', async (data: Buffer) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        const { type, requestId, payload } = message;

        switch (type) {
          case 'chat': {
            const chatPayload = payload as ChatRequest;
            try {
              for await (const token of streamChatCompletion(chatPayload)) {
                sendMessage(ws, {
                  type: 'token',
                  requestId,
                  payload: token,
                });
              }
              sendMessage(ws, {
                type: 'complete',
                requestId,
                payload: 'done',
              });
            } catch (error) {
              sendMessage(ws, {
                type: 'error',
                requestId,
                payload: { error: (error as Error).message },
              });
            }
            break;
          }

          case 'complete': {
            const completionPayload = payload as CompletionRequest;
            try {
              const completion = await codeCompletion(completionPayload);
              sendMessage(ws, {
                type: 'complete',
                requestId,
                payload: { completion },
              });
            } catch (error) {
              sendMessage(ws, {
                type: 'error',
                requestId,
                payload: { error: (error as Error).message },
              });
            }
            break;
          }

          case 'transform': {
            const transformPayload = payload as TransformRequest;
            try {
              const result = await transformCode(transformPayload);
              sendMessage(ws, {
                type: 'complete',
                requestId,
                payload: result,
              });
            } catch (error) {
              sendMessage(ws, {
                type: 'error',
                requestId,
                payload: { error: (error as Error).message },
              });
            }
            break;
          }

          default:
            sendMessage(ws, {
              type: 'error',
              requestId,
              payload: { error: `Unknown message type: ${type}` },
            });
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          requestId: 'unknown',
          payload: { error: 'Invalid message format' },
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send welcome message
    sendMessage(ws, {
      type: 'complete',
      requestId: 'welcome',
      payload: 'Connected to HarshaX AI server',
    });
  });

  console.log('WebSocket server initialized');
}
