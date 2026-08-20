# AdonisJS v6 Backend Template

Este repositório é um template base para desenvolvimento de APIs modernas com [AdonisJS v6](https://docs.adonisjs.com/), utilizando tipagem robusta, autenticação via JWT, validação com Zod e uma arquitetura escalável baseada no padrão MSC (Model-Service-Controller).

> Clique no botão "Use this template" no topo da página para criar seu repositório com base neste modelo.

---

## 📁 Estrutura do Projeto

```
app/
├── abilities/            # Definições de permissões para o Bouncer
├── controllers/          # Controllers HTTP (herdam de BaseController)
├── errors/               # Definições de erros reutilizáveis
├── exceptions/           # Tratamento de exceções customizadas
├── middleware/           # Middlewares globais e de rotas
├── models/               # Modelos que interagem com o banco (herdam de BaseModel)
├── policies/             # Policies usadas para controle de acesso
├── services/             # Regras de negócio (herdam de BaseService)
├── utils/                # Funções auxiliares
└── validators/           # Schemas de validação com Zod (herdam de BaseValidator)

config/
├── app.ts
├── database.ts
└── ...

start/
├── kernel.ts             # Registra middlewares
└── routes.ts             # Define as rotas da aplicação

.env                     # Variáveis de ambiente
tsconfig.json            # Configuração do TypeScript
package.json             # Dependências e scripts
README.md                # Este arquivo
```

---

## 🚀 O que vem pronto

- AdonisJS v6 configurado
- Estrutura em MSC (Model-Service-Controller)
- Validação com Zod via `BaseValidator`
- Autenticação com JWT (`jsonwebtoken`)
- Controle de acesso com `Bouncer` + `Policies`
- BaseController, BaseService e BaseModel prontos para extensão
- Middleware para autenticação já incluso
- Tratamento centralizado de erros e exceções

---

## ▶️ Como começar

1. Clique em "Use this template" no topo do repositório no GitHub.

2. Dê um nome ao seu repositório e crie o projeto.

3. Clone o novo repositório criado:

```bash
git clone https://github.com/seu-usuario/seu-backend-adonis.git
cd seu-backend-adonis
```

4. Instale as dependências:

```bash
npm install
```

5. Copie o arquivo de variáveis de ambiente:

```bash
cp .env.example .env
```

6. Rode as migrations (se houver):

```bash
node ace migration:run
```

7. Popule o banco (se houver seeders):

```bash
node ace db:seed
```

8. Inicie o servidor:

```bash
npm run dev
```

ou inicie o debug mode

---
## ▶️ Executando triggers SQL customizadas

Este template inclui um comando para executar arquivos `.sql` de triggers localizados em `database/trigger`.

Para rodar todos os arquivos SQL dessa pasta (útil para criar triggers, funções, etc. no banco), use:
Executar trigger:

```bash
node ace run:triggers
```

## ✅ Validação com Zod

A validação é feita com `zod`, centralizada em `validators/`, e extendida a partir do `BaseValidator`, que facilita o reaproveitamento e a padronização.

Exemplo:

```ts
// validators/UserValidator.ts
import { z } from 'zod'
import BaseValidator from './BaseValidator'

export default class UserValidator extends BaseValidator {
  schema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
  })
}
```

---

## 🔐 Autenticação com JWT

A autenticação é feita usando `jsonwebtoken`. Um middleware garante que rotas protegidas verifiquem a validade do token.

Middleware:

```ts
// middleware/Auth.ts
import jwt from 'jsonwebtoken'
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class AuthMiddleware {
  async handle({ request, response, ctx }: HttpContextContract, next: () => Promise<void>) {
    const authHeader = request.header('Authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return response.unauthorized({ message: 'Token não fornecido' })
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!)
      ctx.user = payload // Injeta o user no contexto
      await next()
    } catch {
      return response.unauthorized({ message: 'Token inválido ou expirado' })
    }
  }
}
```

---

## 🧠 Base Classes (MSC)

- **BaseModel**: abstração para comportamento comum de models.
- **BaseService**: centraliza a lógica de negócio e comunicação com o model.
- **BaseController**: expõe ações públicas que utilizam os services.
- **BaseValidator**: padroniza e simplifica a validação com Zod.

Exemplo de uso:

```ts
// services/UserService.ts
import BaseService from './BaseService'
import User from 'App/Models/User'

export default class UserService extends BaseService<typeof User> {
  constructor() {
    super(User)
  }

  async findByEmail(email: string) {
    return this.model.query().where('email', email).first()
  }
}
```

---

## 🛡️ Policies (Controle de Acesso)

Para usar policies com o Bouncer, você pode fazer assim:

1. Crie a policy:

```ts
// policies/PostPolicy.ts
import { Bouncer } from '@adonisjs/bouncer'
import User from 'App/Models/User'
import Post from 'App/Models/Post'

export const PostPolicy: Bouncer.Policy = {
  async update(user: User, post: Post) {
    return user.id === post.userId
  },
}
```

2. Importe e use no controller:

```ts
// import bouncer from HttpContext using js destructuring
// await bouncer.with(this.policy).denies()

import { bouncer } from '@adonisjs/bouncer/build/standalone'

export default class PostController {
  async update({ request, response, bouncer }: HttpContextContract) {
    const post = await Post.findOrFail(request.param('id'))

    // Verificação com policy
    await bouncer.with('PostPolicy').denies('update', post)

    // se passou, atualiza
    post.merge(request.only(['title', 'content']))
    await post.save()

    return response.ok(post)
  }
}
```

> **Dica:** Não esqueça de registrar suas policies em `start/bouncer.ts`

---

## 📦 Tecnologias Utilizadas

- [AdonisJS v6](https://adonisjs.com/)
- [Zod](https://zod.dev/)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [Bouncer](https://docs.adonisjs.com/guides/authorization)
- TypeScript

---

## 📄 Licença

Distribuído sob a licença MIT.
