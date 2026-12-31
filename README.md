# Consulta de dados do veículo — Cloudflare Pages

Projeto pronto para Cloudflare Pages, preservando o layout original.

## Estrutura
- `public/index.html`: página do site.
- `functions/api/consulta.js`: endpoint `POST /api/consulta`.
- `functions/api/status.js`: endpoint `GET /api/status`.

## Publicar pelo terminal (recomendado)
1. Instale Node.js 18 ou superior.
2. Extraia este ZIP e abra o terminal dentro da pasta extraída.
3. Instale as ferramentas:
   ```bash
   npm install
   ```
4. Faça login na Cloudflare:
   ```bash
   npx wrangler login
   ```
5. Crie o projeto Pages (se ainda não existir):
   ```bash
   npx wrangler pages project create consulta-veicular
   ```
6. Cadastre o token como secret:
   ```bash
   npx wrangler pages secret put FETCHBRASIL_TOKEN --project-name consulta-veicular
   ```
7. Publique:
   ```bash
   npx wrangler pages deploy public --project-name consulta-veicular
   ```

## Configuração pelo painel
No projeto Pages, abra **Settings → Variables and Secrets** e crie `FETCHBRASIL_TOKEN` como secret. Faça novo deploy após configurar.

## Observações
- O token é lido somente pela Function no servidor.
- O endpoint retorna apenas campos cadastrais do veículo, sem dados pessoais do proprietário.
- A integração apresenta prévia informativa e não gera nem simula CRLV.
- Não publique o token no repositório.
