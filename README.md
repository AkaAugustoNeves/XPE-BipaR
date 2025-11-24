# BipaR - Sistema de Notificação para Microempreendedores

## 1. Introdução

### 1.1 Finalidade
Este documento tem como objetivo descrever as principais decisões de projeto tomadas pela equipe de desenvolvimento e os critérios considerados durante a tomada destas decisões. Suas informações incluem a parte de hardware e software do sistema.

### 1.2 Escopo
O BipaR é um aplicativo de comunicação integrado ao WhatsApp para microempreendedores que tem o "fiado" como opção de pagamento, visando reduzir em até 70% o tempo de fechamento das contas mensal e notificando os clientes. Os desenvolvedores são responsáveis por seguir este documento visando garantir o padrão proposto para a arquitetura.

### 1.3 Visão Geral
Este documento contém os detalhes sobre as características arquiteturais escolhidas pela equipe de desenvolvimento para a solução em software do projeto BipaR. Nele estão contidos os seguintes pontos, respectivamente: 
- Caso de Uso
- Requisitos Funcionais e não funcionais
- Representação da Arquitetura
- Metas e restrições de Arquitetura
- Visão lógica
- Visão de implementação

---

## 2. Caso de Uso

### UC01 - Fechamento Mensal

**Ator Principal:** Sistema 

**Atores Secundários:**
- Cliente (receptor da notificação)
- Serviço de Pagamento
- Serviço de Mensageria (WhatsApp)

**Pré-condições:**
- Sistema iniciado
- Parâmetro "dia de fechamento" configurado (padrão: dia 1)
- Microempreendedor possui sessão válida do WhatsApp ativa
- Existem compras não pagas no mês anterior

**Fluxo Principal:**

1. Sistema aguarda até o dia (X) configurado para fechamento
2. Sistema busca todas as compras não pagas do mês anterior
3. Sistema agrupa e calcula o total por cliente
4. Para cada cliente com débito:
   
   4.1. Sistema valida sessão do WhatsApp
   - [E1] Se sessão inválida: Registra erro e continua para próximo cliente
   
   4.2. Sistema solicita geração de QR Code/Link ao Serviço de Pagamento
   - Envia: valor total, dados do cliente, referência (mês/ano)
   - [E2] Se falha na comunicação: Registra erro e encerra o fluxo
   
   4.3. Sistema cria registro da cobrança no banco de dados
   - Status: "Pendente"
   - Data de criação
   - Link e QR Code recebidos
   - cobranca_enviada: false
   
   4.4. Sistema envia mensagem via WhatsApp:
   ```
   Olá {nome_cliente}, existe um débito em aberto 
   referente ao mês {MM/YYYY} no valor de R$ {valor}.
   
   Link para pagamento: {link_pagamento}
   [Imagem: QR Code PIX]
   ```
   
   4.5. Sistema atualiza flag "cobranca_enviada" = true

5. Sistema gera relatório de fechamento mensal

---

## 3. Requisitos Funcionais e Não Funcionais

### 3.1 Requisitos Funcionais

- **RF01** - O sistema deve permitir configurar o dia de fechamento mensal (padrão: dia 1)
- **RF02** - O sistema deve buscar automaticamente todas as compras não pagas do mês anterior no dia configurado
- **RF03** - O sistema deve agrupar e calcular o total de débitos por cliente
- **RF04** - O sistema deve validar a sessão do WhatsApp antes de enviar mensagens
- **RF05** - O sistema deve integrar-se com serviço de pagamento para gerar QR Code PIX e link de pagamento
- **RF06** - O sistema deve registrar cobranças no banco de dados com status, data, link, QR Code e flag de envio
- **RF07** - O sistema deve enviar mensagens personalizadas via WhatsApp contendo: nome do cliente, mês/ano de referência, valor total, link de pagamento e QR Code PIX
- **RF08** - O sistema deve atualizar o status de envio da cobrança após confirmação
- **RF09** - O sistema deve gerar relatório de fechamento mensal
- **RF10** - O sistema deve registrar erros de sessão inválida e continuar o processamento dos demais clientes
- **RF11** - O sistema deve tratar falhas de comunicação com o serviço de pagamento

### 3.2 Requisitos Não Funcionais

- **RNF01** - **Disponibilidade**: O sistema deve estar operacional 24/7 para executar o fechamento no dia configurado
- **RNF02** - **Confiabilidade**: O sistema deve garantir que todas as cobranças sejam processadas, registrando falhas sem interromper o fluxo completo
- **RNF03** - **Segurança**: As integrações com serviços externos (WhatsApp e Pagamento) devem utilizar protocolos seguros de comunicação
- **RNF04** - **Manutenibilidade**: O dia de fechamento deve ser parametrizável sem necessidade de alteração de código
- **RNF05** - **Rastreabilidade**: Todas as operações devem ser registradas (logs) para auditoria e troubleshooting
- **RNF06** - **Tolerância a Falhas**: Falhas individuais (ex: sessão WhatsApp inválida) não devem interromper o processamento dos demais clientes

---

## 4. Prova de Conceito (POC)

**Nota:** Baseado no que já foi levantado, 1.2.2- Escopo do projeto, na parte de premissas:

> "O microempreendedor e seus clientes usam WhatsApp ativamente e o número comercial está disponível"

Considero necessário a criação de uma POC, buscando validar o uso gratuito da ferramenta do WhatsApp através de uma solução interna OnPremisses.

### Status da POC

**POC criada, testada e validada**

### Evidências

#### Criação de Sessão WhatsApp
![Criar Sessão](./imagens/CRIAR_SESSAO.png)

#### Validação de Sessão
![Validar Sessão](./imagens/VALIDAR_SESSAO.png)

#### Mensagem Enviada
![Mensagem Enviada](./imagens/MENSAGEM_ENVIADA.png)

---

## 5. Requisitos Arquiteturais

### 5.1 Requisitos de Performance

**Processamento em Lote**
- O sistema deve ser capaz de processar cobranças de até 95% clientes em até 1 dia
- Cada envio de mensagem WhatsApp não deve ultrapassar 5 segundos
- Tempo de resposta da API REST: < 200ms para operações síncronas

**Concorrência**
- Suportar múltiplas sessões WhatsApp simultâneas (até 3 microempreendedores)
- Processamento paralelo de notificações quando possível

### 5.2 Requisitos de Escalabilidade

**Crescimento Horizontal**
- Arquitetura deve permitir adição de novos módulos sem impacto nos existentes

### 5.3 Requisitos de Disponibilidade

**Alta Disponibilidade**
- Mecanismo de retry para falhas temporárias de comunicação
- Persistência de estado das sessões WhatsApp

**Recuperação de Falhas**
- Sistema deve retomar processamento de cobranças após reinicialização
- Logs detalhados para troubleshooting e recuperação manual

### 5.4 Requisitos de Segurança

**Autenticação e Autorização**
- Autenticação via tokens JWT para APIs
- Controle de acesso baseado em sessões por microempreendedor

**Proteção de Dados**
- Conformidade com LGPD para dados de clientes
- Logs não devem conter informações sensíveis (números de telefone parcialmente mascarados)

### 5.5 Requisitos de Manutenibilidade

**Modularidade**
- Separação clara de responsabilidades entre camadas
- Baixo acoplamento entre módulos

**Configurabilidade**
- Parâmetros externalizados (dia de fechamento, templates de mensagem)
- Configuração via variáveis de ambiente
- Suporte a múltiplos ambientes (dev, homolog, prod)

### 5.6 Requisitos de Integração

**APIs Externas**
- Integração com serviço de pagamento via REST API
- Integração com WhatsApp via biblioteca Venom-bot
- Tolerância a falhas de serviços externos

**Extensibilidade**
- Arquitetura preparada para integração futura com:
  - Outros serviços de mensageria (Telegram, SMS)
  - Outros gateways de pagamento
  - Sistemas ERP de terceiros

---

## 6. Visão Lógica

### 6.1 Arquitetura em Camadas
```
┌─────────────────────────────────────────────────────┐
│           Camada de Apresentação (API)              │
│   Controllers (REST Endpoints)                      │
│   - ClienteController                               |
│   - CompraController                                │
│   - ReportController                                │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│              Camada de Negócio (Services)           │
│   - ClienteService                                  │
│   - WhatsAppService (Gestão de Sessões)             │
│   - CompraService (Lógica de Cobrança)              │
│   - NotificacaoService (Orquestração)               │
│   - PagamentoService                                │
│   - SchedulerService (Cron Jobs)                    │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│          Camada de Acesso a Dados (Repository)      │
│   - ClienteRepository                               │
│   - CompraRepository                                |
│   - PagamentoRepository                             │
│   - LogRepository                                   │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│              Camada de Dados (Database)             │
│   - PostgreSQL                                      │
│   - Tabelas: Cliente, Compra, Pagamento, Log        │
└─────────────────────────────────────────────────────┘
```

### 6.2 Diagrama de Pacotes

O sistema de seguir o Clean Architecture e princípios de DDD.

```
bipar-system/
├── src/
│   ├── api/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   └── dto/
│   │
│   ├── core/
│   │   ├── services/
│   │   │   ├── whatsapp/
│   │   │   ├── compra/
│   │   │   ├── notificacao/
│   │   │   ├── pagamento/
│   │   │   └── scheduler/
│   │   └── domain/
│   │       └── entities/
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   │   ├── repositories/
│   │   │   └── migrations/
│   │   ├── external/
│   │   │   ├── whatsapp-client/
│   │   │   └── payment-client/
│   │   └── config/
│   │
│   └── shared/
│       ├── utils/
│       └── exceptions/

```

## 7. Visão de Implementação

### 7.1 Stack Tecnológico

![arquitetura](./imagens/arquitetura.png)

### 7.2 Detalhamento Tecnológico

#### 7.2.1 WhatsAppSessionService - (On-Premises)
	Runtime: Node.js 18+
	Bibliotecas principais:
		- whatsapp-web.js ou Venom-bot (integração WhatsApp)
		- Chromium (navegador headless para WhatsApp Web)
		- Express (API REST)
	Características:
		- Não requer servidor na nuvem
		- Custo zero de hospedagem
		- Controle total dos dados (LGPD)
		- Sessão WhatsApp persistente
		- Integração
		- Redis acoplado
	

### 7.2.2 Aplicação BipaR
#### 7.2.2.1 Front-end
	Runtime: Node.js 18+
	Framework: Angular	

#### 7.2.2.2 Back-end
	Runtime: Java 17
	Framework: Spring Boot
  Bibliotecas principais:
		- Spring Web
		- Spring OpenFeign

#### 7.2.2.3 Banco de Dados
	Runtime: PostgreSQL 17
	Dados armazenados:
		Entidades: Cliente, Compra, Cobrança, Pagamento
		Logs de auditoria e erros
		Configurações do sistema

## 8. Visão de Implantação 

### Container: WhatsAppSessionService
  - Imagem: node:18
  - Framework: nestJS 
  - Porta: 3000

### Container: BipaR Frontend
  - Imagem: nginx:alpine
  - Framework: Angular
  - Porta: 80

### Container: BipaR Backend
  - Imagem: eclipse-temurin:17-jdk-alpine
  - Framework: Spring boot
  - Porta: 8080

### Container: BipaR Banco de dados
  - Imagem: postgres:17
  - Porta: 5432

### Container: RabbitMQ
  - Imagem: rabbitmq:3-management
  - Porta: 5672


## 8. Integrações externas

### 8.1 Gateway de Pagamento PIX
  - Geração de QR Code e link de pagamento PIX para cada cobrança. Muito provavelmente usando o padrão Strategy.


## 9. Riscos e Mitigações

### 9.1 Riscos Técnicos
#### 9.1.1 Bloqueio da Conta WhatsApp
  - Risco: WhatsApp pode bloquear contas que utilizam automação não oficial.

  - Probabilidade: Alta
  - Impacto: Crítico

  - Mitigações: 
    - Implementar rate limiting
    - Envio de mensagens dentro dos horários comerciais
    - Monitorar sessões

#### 9.1.2 Falha no Gateway de Pagamento
  - Risco: Indisponibilidade ou lentidão no serviço de geração de QR Code PIX.

  - Probabilidade: Média
  - Impacto: Alto

  - Mitigações:
    - Circuit Breaker Pattern - Interromper requisições após 3 falhas consecutivas
    - Fallback para outro gateway - Suporte a múltiplos provedores (Mercado Pago, Asaas, PagSeguro)
    - Timeout configurável - Máximo 10s por requisição

### 9.2 Riscos de Infraestrutura
#### 9.2.1 Indisponibilidade do Servidor On-Premises
  - Risco: WhatsAppSessionService roda localmente, vulnerável a queda de energia/internet.

  - Probabilidade: Alta
  - Impacto: Crítico

  - Mitigações:
    - Em proximas versões esse serviço On-Premises será levado para nuvem. Para o cenário atual não é necessario uso de nuvem.


