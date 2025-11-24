# Instalando Node.js mais recente localmente com NVM

## Opção 1: NVM for Windows (Recomendado)

### 1. Baixe e instale o NVM for Windows:
https://github.com/coreybutler/nvm-windows/releases

Baixe o `nvm-setup.exe` da última release.

### 2. Após instalar, abra um novo PowerShell e execute:

```powershell
# Ver versões disponíveis
nvm list available

# Instalar Node.js 18 LTS
nvm install 18

# Usar Node.js 18 apenas neste terminal
nvm use 18

# Verificar versão
node --version
```

### 3. Rodar o projeto com Node 18:
```powershell
nvm use 18
npm install
npm run start:dev
```

## Opção 2: Usar .nvmrc (Automático)

Criar arquivo `.nvmrc` na raiz do projeto com:
```
18
```

Depois só executar:
```powershell
nvm use
npm install
npm run start:dev
```

## Opção 3: Portable Node.js (Sem instalador)

1. Baixe Node.js portable: https://nodejs.org/dist/v18.20.0/node-v18.20.0-win-x64.zip
2. Extraia na pasta do projeto (ex: `./node-portable/`)
3. Use com caminho completo:
```powershell
.\node-portable\node.exe --version
.\node-portable\npm install
```

## Vantagens do NVM:
✅ Não afeta outras aplicações
✅ Troca de versão fácil e rápida
✅ Mantém múltiplas versões instaladas
✅ Cada terminal pode usar uma versão diferente
