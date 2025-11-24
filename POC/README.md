# WhatsApp API com Express e WhatsApp Web.js

API REST para gerenciar sessões do WhatsApp e enviar mensagens usando Express e WhatsApp Web.js.

## 🚀 Funcionalidades

- ✅ Criar e gerenciar sessões do WhatsApp
- ✅ Enviar mensagens para números específicos
- ✅ Listar sessões ativas
- ✅ Fechar sessões

## 📋 Pré-requisitos

- Node.js 14+
- npm ou yarn
- Google Chrome instalado

## 🔧 Instalação

1. Instale as dependências:
```bash
npm install
```

## 🏃 Como executar

### Modo desenvolvimento
```bash
npm run start:dev
```

### Modo produção
```bash
npm run build
npm start
```

A API estará rodando em: `http://localhost:3000`

## 📡 Endpoints

### 1. Criar nova sessão do WhatsApp

**POST** `/whatsapp/session`

Cria uma nova sessão do WhatsApp e retorna o QR Code para escanear.

**Body:**
```json
{
  "sessionName": "minha-sessao"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Sessão 'minha-sessao' criada com sucesso! Escaneie o QR Code.",
  "qr": "data:image/png;base64,..."
}
```

### 2. Enviar mensagem

**POST** `/whatsapp/send-message`

Envia uma mensagem para um número específico usando uma sessão ativa.

**Body:**
```json
{
  "sessionName": "minha-sessao",
  "phoneNumber": "5511999999999",
  "message": "Olá! Esta é uma mensagem de teste."
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Mensagem enviada com sucesso para 5511999999999!"
}
```

### 3. Listar sessões ativas

**GET** `/whatsapp/sessions`

Lista todas as sessões ativas.

**Resposta:**
```json
{
  "success": true,
  "sessions": ["minha-sessao", "outra-sessao"]
}
```

### 4. Fechar sessão

**DELETE** `/whatsapp/session/:sessionName`

Fecha uma sessão específica.

**Resposta:**
```json
{
  "success": true,
  "message": "Sessão 'minha-sessao' fechada com sucesso!"
}
```

## 📝 Formato do número de telefone

- Use o formato internacional sem '+': `5511999999999`
- Código do país + DDD + número
- Exemplo Brasil: `5511999999999`

## 🔍 Notas importantes

- O QR Code deve ser escaneado dentro de 60 segundos
- Cada sessão mantém uma conexão independente com o WhatsApp
- Os dados da sessão são salvos localmente na pasta `tokens/`
- É recomendado usar nomes de sessão únicos e descritivos

## 🛠️ Tecnologias utilizadas

- Express - Framework Node.js
- WhatsApp Web.js - Biblioteca para automação do WhatsApp
- TypeScript

## 📄 Licença

MIT
