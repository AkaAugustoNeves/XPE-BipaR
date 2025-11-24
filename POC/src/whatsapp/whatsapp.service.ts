import { Injectable, Logger } from '@nestjs/common';
import { create, Whatsapp } from 'venom-bot';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private sessions: Map<string, Whatsapp> = new Map();

  async createSession(sessionName: string): Promise<{ success: boolean; message: string; qr?: string }> {
    try {
      // Verifica se a sessão já existe
      if (this.sessions.has(sessionName)) {
        return {
          success: false,
          message: `Sessão '${sessionName}' já está ativa.`,
        };
      }

      this.logger.log(`Criando nova sessão: ${sessionName}`);

      let qrCode = '';

      const client = await create(
        sessionName,
        (base64Qr) => {
          qrCode = base64Qr;
          this.logger.log(`QR Code gerado para sessão: ${sessionName}`);
        },
        (statusSession) => {
          this.logger.log(`Status da sessão ${sessionName}: ${statusSession}`);
        },
        {
          headless: true,
          devtools: false,
          useChrome: true,
          debug: false,
          logQR: false,
          browserArgs: ['--no-sandbox', '--disable-setuid-sandbox'],
          autoClose: 60000,
          disableWelcome: true,
        }
      );

      this.sessions.set(sessionName, client);

      this.logger.log(`Sessão '${sessionName}' criada com sucesso!`);

      return {
        success: true,
        message: `Sessão '${sessionName}' criada com sucesso! Escaneie o QR Code.`,
        qr: qrCode,
      };
    } catch (error) {
      this.logger.error(`Erro ao criar sessão ${sessionName}:`, error);
      return {
        success: false,
        message: `Erro ao criar sessão: ${error.message}`,
      };
    }
  }

  async sendMessage(
    sessionName: string,
    phoneNumber: string,
    message: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      const client = this.sessions.get(sessionName);

      if (!client) {
        return {
          success: false,
          message: `Sessão '${sessionName}' não encontrada. Crie a sessão primeiro.`,
        };
      }

      // Formata o número de telefone (adiciona @c.us se necessário)
      const formattedNumber = phoneNumber.includes('@c.us') 
        ? phoneNumber 
        : `${phoneNumber.replace(/\D/g, '')}@c.us`;

      await client.sendText(formattedNumber, message);

      this.logger.log(`Mensagem enviada para ${formattedNumber} via sessão ${sessionName}`);

      return {
        success: true,
        message: `Mensagem enviada com sucesso para ${phoneNumber}!`,
      };
    } catch (error) {
      this.logger.error(`Erro ao enviar mensagem:`, error);
      return {
        success: false,
        message: `Erro ao enviar mensagem: ${error.message}`,
      };
    }
  }

  getActiveSessions(): string[] {
    return Array.from(this.sessions.keys());
  }

  async closeSession(sessionName: string): Promise<{ success: boolean; message: string }> {
    try {
      const client = this.sessions.get(sessionName);

      if (!client) {
        return {
          success: false,
          message: `Sessão '${sessionName}' não encontrada.`,
        };
      }

      await client.close();
      this.sessions.delete(sessionName);

      this.logger.log(`Sessão '${sessionName}' fechada com sucesso!`);

      return {
        success: true,
        message: `Sessão '${sessionName}' fechada com sucesso!`,
      };
    } catch (error) {
      this.logger.error(`Erro ao fechar sessão ${sessionName}:`, error);
      return {
        success: false,
        message: `Erro ao fechar sessão: ${error.message}`,
      };
    }
  }
}
