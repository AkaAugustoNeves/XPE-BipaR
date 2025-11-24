import { Client, LocalAuth } from 'whatsapp-web.js';
import * as path from 'path';
import * as fs from 'fs';
import * as qrcode from 'qrcode';

class WhatsappService {
  private sessions: Map<string, Client> = new Map();
  private readonly chromiumPath = path.join(__dirname, '../../node_modules/puppeteer/.local-chromium');

  private getChromiumExecutablePath(): string | undefined {
    try {
      // Procura o executável do Chromium no diretório local
      const chromiumDir = this.chromiumPath;
      if (fs.existsSync(chromiumDir)) {
        const folders = fs.readdirSync(chromiumDir);
        for (const folder of folders) {
          const execPath = path.join(chromiumDir, folder, 'chrome-win', 'chrome.exe');
          if (fs.existsSync(execPath)) {
            console.log(`Usando Chromium local: ${execPath}`);
            return execPath;
          }
        }
      }
    } catch (error) {
      console.log('Chromium local não encontrado, usando padrão do Puppeteer');
    }
    return undefined;
  }

  async createSession(sessionName: string): Promise<{ success: boolean; message: string; qr?: string }> {
    try {
      if (this.sessions.has(sessionName)) {
        return {
          success: false,
          message: `Sessão '${sessionName}' já está ativa.`,
        };
      }

      console.log(`Criando nova sessão: ${sessionName}`);

      const executablePath = this.getChromiumExecutablePath();

      const client = new Client({
        authStrategy: new LocalAuth({ 
          clientId: sessionName,
          dataPath: './whatsapp-sessions' // Mantém sessões salvas localmente
        }),
        qrMaxRetries: 5,
        puppeteer: {
          headless: true,
          executablePath: executablePath, // Usa o Chromium local se disponível
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu',
            '--disable-software-rasterizer',
            '--disable-extensions',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
            '--disable-ipc-flooding-protection',
            '--disk-cache-size=52428800', // Cache de 50MB
            '--aggressive-cache-discard',
            '--disable-cache',
            '--disable-application-cache',
            '--disable-offline-load-stale-cache',
            '--js-flags="--max-old-space-size=4096"',
            '--max-old-space-size=4096'
          ],
          timeout: 90000, // 90 segundos de timeout
        },
      });

      // Promise que resolve quando o QR Code for gerado
      const qrCodePromise = new Promise<string>((resolve) => {
        client.once('qr', async (qr) => {
          console.log(`String QR recebida: ${qr}`);
          console.log(`QR Code gerado para sessão: ${sessionName}`);
          
          // Converte a string (link ou QR tradicional) em imagem base64
          const qrCodeBase64 = await qrcode.toDataURL(qr);
          resolve(qrCodeBase64);
        });
      });

      client.on('ready', () => {
        console.log(`Sessão '${sessionName}' conectada com sucesso!`);
      });

      client.on('authenticated', () => {
        console.log(`Sessão '${sessionName}' autenticada!`);
      });

      client.on('auth_failure', (msg) => {
        console.error(`Falha na autenticação da sessão ${sessionName}:`, msg);
      });

      await client.initialize();

      this.sessions.set(sessionName, client);

      // Aguarda o primeiro QR Code ser gerado
      const qrCodeData = await qrCodePromise;

      return {
        success: true,
        message: `Sessão '${sessionName}' criada com sucesso! Escaneie o QR Code.`,
        qr: qrCodeData,
      };
    } catch (error) {
      console.error(`Erro ao criar sessão ${sessionName}:`, error);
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

      // Verifica se o cliente está pronto
      const state = await client.getState();
      if (state !== 'CONNECTED') {
        return {
          success: false,
          message: `Sessão '${sessionName}' não está conectada. Status atual: ${state}. Aguarde a conexão ou reconecte.`,
        };
      }

      const formattedNumber = phoneNumber.includes('@c.us') 
        ? phoneNumber 
        : `${phoneNumber.replace(/\D/g, '')}@c.us`;

      await client.sendMessage(formattedNumber, message);

      console.log(`Mensagem enviada para ${formattedNumber} via sessão ${sessionName}`);

      return {
        success: true,
        message: `Mensagem enviada com sucesso para ${phoneNumber}!`,
      };
    } catch (error) {
      console.error(`Erro ao enviar mensagem:`, error);
      return {
        success: false,
        message: `Erro ao enviar mensagem: ${error.message}`,
      };
    }
  }

  getActiveSessions(): string[] {
    return Array.from(this.sessions.keys());
  }

  async getSessionStatus(sessionName: string): Promise<{ success: boolean; status?: string; message: string }> {
    try {
      const client = this.sessions.get(sessionName);

      if (!client) {
        return {
          success: false,
          message: `Sessão '${sessionName}' não encontrada.`,
        };
      }

      const state = await client.getState();

      return {
        success: true,
        status: state,
        message: `Status da sessão '${sessionName}': ${state}`,
      };
    } catch (error) {
      return {
        success: false,
        message: `Erro ao obter status: ${error.message}`,
      };
    }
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

      await client.destroy();
      this.sessions.delete(sessionName);

      console.log(`Sessão '${sessionName}' fechada com sucesso!`);

      return {
        success: true,
        message: `Sessão '${sessionName}' fechada com sucesso!`,
      };
    } catch (error) {
      console.error(`Erro ao fechar sessão ${sessionName}:`, error);
      return {
        success: false,
        message: `Erro ao fechar sessão: ${error.message}`,
      };
    }
  }
}

export const whatsappService = new WhatsappService();
