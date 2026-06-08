This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.


## Docker Configuration

To create the container just open docker desktop and run:

```bash
docker-compose up -d
```

#### Troubleshooting

If you already created the container previosly and changes have been made, you should consider running:

```bash
docker-compose down -v
```
### Access to pgAdmin

1. Abre `http://localhost:5050`
2. Ingresa con `admin@cba.edu` / `admin`
3. Registra un servidor nuevo con los siguientes parámetros:

```
Host:     Your local IP
Port:     5432
Database: cba_mis_db
Username: admin
Password: admin123
```