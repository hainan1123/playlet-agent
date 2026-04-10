import { Injectable } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { Calculator } from '@langchain/community/tools/calculator';

@Injectable()
export class AgentService {
  private llm: any;
  private tools: any[] = [];

  constructor() {
    this.initializeAgent();
  }

  private initializeAgent() {
    this.tools = [
      new Calculator(),
    ];

    const apiKey = 'sk-55435abb496044e886bcb9079f16ec16';
    if (!apiKey) {
      throw new Error('DASHSCOPE_API_KEY 未配置');
    }

    this.llm = new ChatOpenAI({
      model: 'qwen-plus',
      apiKey,
      configuration: {
        baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      },
      temperature: 0,
    });
  }

  async chat(message: string, sessionId?: string): Promise<string> {
    try {
      const prompt = `你是一个智能助手，可以帮助用户回答问题和执行任务。当你需要计算数学问题时可以使用Calculator工具。用户的问题是: ${message}`;

      const response = await this.llm.invoke(prompt);
      return typeof response === 'string' ? response : response.content || JSON.stringify(response);
    } catch (error) {
      console.error('Agent execution error:', error);
      return `处理您的问题时出现错误: ${error instanceof Error ? error.message : '未知错误'}`;
    }
  }
}

