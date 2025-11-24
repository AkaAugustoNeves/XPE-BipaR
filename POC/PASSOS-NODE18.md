# Passos para ativar Node 18 no projeto

## IMPORTANTE: Execute no PowerShell como ADMINISTRADOR

1. Feche todos os terminais abertos
2. Abra PowerShell como **Administrador** (botão direito > Executar como Administrador)
3. Execute:

```powershell
nvm use 18.20.8
```

4. Verifique se funcionou:

```powershell
node --version
```

Deve mostrar: `v18.20.8`

5. Navegue até a pasta do projeto:

```powershell
cd "C:\Users\Augusto Neves\Desktop\pos-br-notificador\POC"
```

6. Reinstale as dependências com Node 18:

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
```

7. Inicie o servidor:

```powershell
npm run start:dev
```

---

## Sempre que abrir novo terminal:

Execute no PowerShell:
```powershell
nvm use 18.20.8
```

Isso ativa o Node 18 apenas para aquele terminal, sem afetar o resto do sistema!
