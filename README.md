# Caça ao Número Secreto

Aplicação web educacional com login por perfil, painel de administração e o jogo Caça ao Número Secreto.

## Requisitos

- Node.js (recomenda-se a versão 18 ou superior)
- npm

## Executar localmente

No terminal, abra a pasta do projeto e instale as dependências:

```bash
npm install
```

Inicie o servidor:

```bash
npm start
```

Abra [http://localhost:3000](http://localhost:3000) no navegador. Para parar o servidor, pressione `Ctrl+C` no terminal em que ele está rodando.

## Como usar

- A página inicial apresenta o login. As contas de demonstração estão definidas no array `USUARIOS` de `server.js`.
- Alunos autenticados veem o catálogo e podem abrir os jogos ativos.
- Professores e administradores veem a central administrativa, podem gerenciar o catálogo e testar os jogos pelas rotas cadastradas.
- Os novos itens do catálogo usam a mecânica existente e abrem `/jogos/deducao-numerica`.

### Logins de demonstração

| Perfil | Login | Senha
| --- | --- |
| Aluno | `20260201` | '1234'
| Aluno | `20260502` | '4321'
| Professor | `PROF1001` | 'admin2026'



## Observações de desenvolvimento

- O servidor usa a porta `3000`, definida no início de `server.js`. Se ela estiver ocupada, encerre o processo que a utiliza ou altere essa configuração.
- Catálogo, sessões e pontuações são armazenados apenas em memória. Eles são reiniciados quando o servidor para; não há banco de dados configurado.
- As contas são fixas para demonstração e estão definidas no código. Antes de publicar o sistema, substitua essa autenticação por uma solução adequada e não reutilize credenciais de desenvolvimento.
