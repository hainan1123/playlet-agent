import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class AgentChatDto {
  @ApiProperty({ description: '用户输入的消息' })
  @IsString()
  message: string;

  @ApiProperty({ description: '可选的对话ID，用于多轮对话', required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;
}