import { Controller, Post, Body, Get, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { readFileSync } from 'fs';
import { join } from 'path';
import { AgentService } from './agent.service';
import { AgentChatDto } from './dto/agent-chat.dto';

@ApiTags('Agent')
@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get('chat')
  @Header('Content-Type', 'text/html; charset=utf-8')
  chatPage() {
    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Agent Chat 调试页面</title>
  <style>
    :root {
      --bg: #f4f1e8;
      --panel: #fffdf8;
      --ink: #202022;
      --muted: #5b5c62;
      --accent: #dd6a2f;
      --accent-2: #1f7a8c;
      --line: #e8dccf;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
      color: var(--ink);
      background:
        radial-gradient(circle at 10% 10%, #fbead9 0 20%, transparent 21%),
        radial-gradient(circle at 90% 85%, #dff0f3 0 18%, transparent 19%),
        var(--bg);
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .app {
      width: min(920px, 100%);
      height: min(88vh, 860px);
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 20px;
      box-shadow: 0 18px 45px rgba(32, 32, 34, 0.14);
      display: grid;
      grid-template-rows: auto 1fr auto;
      overflow: hidden;
    }
    .head {
      padding: 16px 18px;
      border-bottom: 1px solid var(--line);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .title {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.2px;
    }
    .session {
      width: 220px;
      border: 1px solid var(--line);
      background: #fff;
      border-radius: 10px;
      padding: 8px 10px;
      color: var(--ink);
    }
    .messages {
      padding: 18px;
      overflow: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .bubble {
      max-width: 82%;
      padding: 10px 12px;
      border-radius: 12px;
      line-height: 1.45;
      white-space: pre-wrap;
      animation: fadeIn 0.2s ease;
    }
    .user {
      margin-left: auto;
      background: #ffe6d8;
      border: 1px solid #f3c8b1;
    }
    .assistant {
      margin-right: auto;
      background: #e6f3f6;
      border: 1px solid #c4e2ea;
    }
    .composer {
      border-top: 1px solid var(--line);
      padding: 12px;
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 10px;
    }
    .input {
    width: 100%;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 12px;
      min-height: 76px;
      resize: vertical;
      font: inherit;
      color: var(--ink);
    }
    .send {
      align-self: end;
      border: 0;
      border-radius: 10px;
      padding: 12px 16px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      color: #fff;
      font-weight: 700;
      cursor: pointer;
      margin-bottom: 40px;
    }
    .hint {
      font-size: 12px;
      color: var(--muted);
      margin-top: 6px;
      padding-left: 2px;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @media (max-width: 680px) {
      .app { height: 92vh; }
      .head { flex-direction: column; align-items: flex-start; }
      .session { width: 100%; }
      .bubble { max-width: 92%; }
      .composer { grid-template-columns: 1fr; }
      .send { width: 100%; }
    }
  </style>
</head>
<body>
  <section class="app">
    <header class="head">
      <div class="title">Agent Chat 调试页面</div>
      <input id="sessionId" class="session" placeholder="sessionId（默认 default）" value="default" />
    </header>
    <main id="messages" class="messages"></main>
    <footer class="composer">
      <div>
        <textarea id="message" class="input" placeholder="输入你的问题，按 Enter 发送，Shift+Enter 换行"></textarea>
        <div class="hint">接口: POST /agent/chat</div>
      </div>
      <button id="sendBtn" class="send">发送</button>
    </footer>
  </section>

  <script>
    const $messages = document.getElementById('messages');
    const $message = document.getElementById('message');
    const $session = document.getElementById('sessionId');
    const $send = document.getElementById('sendBtn');

    function escapeHtml(text) {
      return text
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
    }

    function push(role, content) {
      const div = document.createElement('div');
      div.className = 'bubble ' + role;
      div.innerHTML = escapeHtml(content);
      $messages.appendChild(div);
      $messages.scrollTop = $messages.scrollHeight;
    }

    async function send() {
      const msg = $message.value.trim();
      if (!msg) return;

      const sessionId = ($session.value || 'default').trim();
      push('user', msg);
      $message.value = '';

      try {
        const res = await fetch('/agent/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: msg, sessionId }),
        });
        const data = await res.json();
        const reply = data?.data?.message ?? JSON.stringify(data);
        push('assistant', String(reply));
      } catch (err) {
        push('assistant', '请求失败: ' + (err?.message ?? '未知错误'));
      }
    }

    $send.addEventListener('click', send);
    $message.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });

    push('assistant', '你好，我是调试页面。你可以直接在这里测试 /agent/chat 接口。');
  </script>
</body>
</html>`;
  }

  @Post('chat')
  @ApiOperation({ summary: '与 Agent 对话' })
  @ApiResponse({ status: 200, description: '返回 Agent 的响应' })
  async chat(@Body() agentChatDto: AgentChatDto) {
    const result = await this.agentService.chat(
      agentChatDto.message,
      agentChatDto.sessionId,
    );
    return {
      success: true,
      data: {
        message: result,
        sessionId: agentChatDto.sessionId || 'default',
      },
    };
  }

  @Post('clear')
  @ApiOperation({ summary: '清除会话历史' })
  @ApiResponse({ status: 200, description: '会话已清除' })
  clear(@Body('sessionId') sessionId = 'default') {
    // this.agentService.clearSession(sessionId);
    return {
      success: true,
      data: { message: `已清除会话 ${sessionId}` },
    };
  }
}
