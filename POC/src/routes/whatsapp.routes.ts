import { Router, Request, Response } from 'express';
import { whatsappService } from '../services/whatsapp.service';

export const whatsappRouter = Router();

// Criar nova sessão
whatsappRouter.post('/session', async (req: Request, res: Response) => {
  try {
    const { sessionName } = req.body;

    if (!sessionName) {
      return res.status(400).json({
        success: false,
        message: 'O campo sessionName é obrigatório',
      });
    }

    const result = await whatsappService.createSession(sessionName);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
    });
  }
});

// Enviar mensagem
whatsappRouter.post('/send-message', async (req: Request, res: Response) => {
  try {
    const { sessionName, phoneNumber, message } = req.body;

    if (!sessionName || !phoneNumber || !message) {
      return res.status(400).json({
        success: false,
        message: 'Os campos sessionName, phoneNumber e message são obrigatórios',
      });
    }

    const result = await whatsappService.sendMessage(sessionName, phoneNumber, message);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
    });
  }
});

// Listar sessões ativas
whatsappRouter.get('/sessions', (req: Request, res: Response) => {
  try {
    const sessions = whatsappService.getActiveSessions();
    return res.json({
      success: true,
      sessions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
    });
  }
});

// Verificar status da sessão
whatsappRouter.get('/session/:sessionName/status', async (req: Request, res: Response) => {
  try {
    const { sessionName } = req.params;

    if (!sessionName) {
      return res.status(400).json({
        success: false,
        message: 'O parâmetro sessionName é obrigatório',
      });
    }

    const result = await whatsappService.getSessionStatus(sessionName);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
    });
  }
});

// Fechar sessão
whatsappRouter.delete('/session/:sessionName', async (req: Request, res: Response) => {
  try {
    const { sessionName } = req.params;

    if (!sessionName) {
      return res.status(400).json({
        success: false,
        message: 'O parâmetro sessionName é obrigatório',
      });
    }

    const result = await whatsappService.closeSession(sessionName);
    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
    });
  }
});
