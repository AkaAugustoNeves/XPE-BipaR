import { Controller, Post, Body, Get, Delete, Param } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { CreateSessionDto, SendMessageDto } from './dto/whatsapp.dto';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @Post('session')
  async createSession(@Body() createSessionDto: CreateSessionDto) {
    return this.whatsappService.createSession(createSessionDto.sessionName);
  }

  @Post('send-message')
  async sendMessage(@Body() sendMessageDto: SendMessageDto) {
    return this.whatsappService.sendMessage(
      sendMessageDto.sessionName,
      sendMessageDto.phoneNumber,
      sendMessageDto.message
    );
  }

  @Get('sessions')
  getActiveSessions() {
    return {
      success: true,
      sessions: this.whatsappService.getActiveSessions(),
    };
  }

  @Delete('session/:sessionName')
  async closeSession(@Param('sessionName') sessionName: string) {
    return this.whatsappService.closeSession(sessionName);
  }
}
