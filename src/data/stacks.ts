export interface StackItem {
  name: string
  key: 'react' | 'typescript' | 'nodejs' | 'nestjs' | 'mysql' | 'postgresql' | 'javascript' | 'api' | 'aws' | 'devops' | 'security'
  icon: 'react' | 'node' | 'nest' | 'ts' | 'mysql' | 'psql' | 'postgresql' | 'javascript' | 'api' | 'aws' | 'devops' | 'security'
  desc: string
  href: string
  color: string
}

export const stacks: StackItem[] = [
  {
    name: 'React',
    key: 'react',
    icon: 'react',
    desc: 'Hooks, Fiber architecture, reconciliation, performance optimization, and React 19 features.',
    href: '/react/',
    color: 'from-cyan-400 to-sky-600',
  },
  {
    name: 'TypeScript',
    key: 'typescript',
    icon: 'ts',
    desc: 'Utility types, conditional and infer types, recursive types, decorators, and large-scale typing patterns.',
    href: '/typescript/',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    name: 'Node.js',
    key: 'nodejs',
    icon: 'node',
    desc: 'Event loop, Streams, Buffer, libuv, clustering, concurrency, and backpressure handling.',
    href: '/nodejs/',
    color: 'from-lime-400 to-green-600',
  },
  {
    name: 'NestJS',
    key: 'nestjs',
    icon: 'nest',
    desc: 'Modules, dependency injection, Guards, Pipes, Interceptors, microservices, and architecture design.',
    href: '/nestjs/',
    color: 'from-rose-500 to-red-600',
  },
  {
    name: 'JavaScript',
    key: 'javascript',
    icon: 'javascript',
    desc: 'ES6+, closures, prototypes, async/await, event loop, modules, and DOM/BOM fundamentals.',
    href: '/javascript/',
    color: 'from-yellow-400 to-amber-500',
  },
  {
    name: 'API',
    key: 'api',
    icon: 'api',
    desc: 'RESTful design, GraphQL, authentication, rate limiting, versioning, and API documentation.',
    href: '/api/',
    color: 'from-sky-500 to-blue-600',
  },
  {
    name: 'AWS',
    key: 'aws',
    icon: 'aws',
    desc: 'EC2, S3, Lambda, RDS, IAM, VPC, CloudFront, and cloud architecture best practices.',
    href: '/aws/',
    color: 'from-orange-400 to-amber-600',
  },
  {
    name: 'DevOps',
    key: 'devops',
    icon: 'devops',
    desc: 'CI/CD pipelines, Docker, Kubernetes, IaC, monitoring, and deployment automation.',
    href: '/devops/',
    color: 'from-blue-400 to-blue-600',
  },
  {
    name: 'MySQL',
    key: 'mysql',
    icon: 'mysql',
    desc: 'Indexing, transactions, locking, MVCC, execution plans, replication, and query optimization.',
    href: '/mysql/',
    color: 'from-blue-500 to-orange-400',
  },
  {
    name: 'PostgreSQL',
    key: 'postgresql',
    icon: 'psql',
    desc: 'MVCC, indexing strategies, isolation levels, query planning, extensions, and performance tuning.',
    href: '/postgresql/',
    color: 'from-sky-500 to-blue-700',
  },
  {
    name: 'Security',
    key: 'security',
    icon: 'security',
    desc: 'OWASP Top 10:2025, XSS, CSP, CSRF, CORS, authentication, sessions, JWT, OAuth 2.0/PKCE, access control, SSRF, supply chain, and secure CI/CD.',
    href: '/security/',
    color: 'from-amber-400 to-yellow-500',
  }
]

export const features = [
  {
    title: 'Structured Interview Tracks',
    desc: '11 focused tracks across frontend, backend, databases, cloud, and security — drill into one stack or run a full-stack mock.',
  },
  {
    title: 'Answer + Code + Follow-ups',
    desc: 'Every card pairs a reference answer with vulnerable vs. fixed code snippets and senior-level follow-up questions.',
  },
  {
    title: 'Tiered & Instant Search',
    desc: 'Filter by 🟢 Easy, 🟡 Medium, or 🔴 Hard, search across questions instantly with Pagefind, and review anywhere on static pages.',
  },
]

export const stackMeta = stacks

export const stackNameMap = Object.fromEntries(
  stacks.map((s) => [s.key, s.name])
) as Record<StackItem['key'], string>