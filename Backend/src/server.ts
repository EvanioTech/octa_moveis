import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { notFoundMiddleware } from './Middlewares/notFound.js';

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

// Rota Raiz
app.get('/', (req: Request, res: Response) => {
  return res.status(200).json({ 
    message: "Servidor da Loja de Móveis está Online!",
    endpoints: {
      listarProdutos: "GET /produtos",
      buscarProduto: "GET /produtos/:id",
      criarProduto: "POST /produtos",
      atualizarProduto: "PUT /produtos/:id",
      deletarProduto: "DELETE /produtos/:id"
    }
  });
});

// GET - Listar todos os produtos
app.get('/produtos', async (req: Request, res: Response) => {
    try {
        const produtos = await prisma.produto.findMany({
          orderBy: { criadoEm: 'desc' }
        });
        return res.json(produtos);
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        return res.status(500).json({ error: 'Falha ao consultar o banco de dados.' });
    }
});

// GET - Buscar produto por ID
app.get('/produtos/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const produto = await prisma.produto.findUnique({
            where: { id: Number(id) }
        });

        if (!produto) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }

        return res.json(produto);
    } catch (error) {
        console.error("Erro ao buscar produto:", error);
        return res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// POST - Criar novo produto
app.post('/produtos', async (req: Request, res: Response) => {
    try {
        const { nome, descricao, preco, emEstoque, quantidade } = req.body;

        // Validação
        if (!nome || preco === undefined) {
            return res.status(400).json({ 
                error: 'Nome e preço são obrigatórios' 
            });
        }

        const novoProduto = await prisma.produto.create({
            data: {
                nome,
                descricao: descricao || null,
                preco: parseFloat(preco),
                emEstoque: emEstoque !== undefined ? Boolean(emEstoque) : true,
                quantidade: quantidade !== undefined ? Number(quantidade) : 0
            }
        });

        return res.status(201).json({
            message: 'Produto criado com sucesso!',
            produto: novoProduto
        });
    } catch (error) {
        console.error("Erro ao criar produto:", error);
        return res.status(500).json({ error: 'Erro ao criar produto' });
    }
});

// PUT - Atualizar produto
app.put('/produtos/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { nome, descricao, preco, emEstoque } = req.body;

        // Verifica se o produto existe
        const produtoExistente = await prisma.produto.findUnique({
            where: { id: Number(id) }
        });

        if (!produtoExistente) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }

        const produtoAtualizado = await prisma.produto.update({
            where: { id: Number(id) },
            data: {
                ...(nome && { nome }),
                ...(descricao !== undefined && { descricao }),
                ...(preco !== undefined && { preco: parseFloat(preco) }),
                ...(emEstoque !== undefined && { emEstoque: Boolean(emEstoque) })
            }
        });

        return res.json({
            message: 'Produto atualizado com sucesso!',
            produto: produtoAtualizado
        });
    } catch (error) {
        console.error("Erro ao atualizar produto:", error);
        return res.status(500).json({ error: 'Erro ao atualizar produto' });
    }
});

// DELETE - Deletar produto
app.delete('/produtos/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Verifica se o produto existe
        const produtoExistente = await prisma.produto.findUnique({
            where: { id: Number(id) }
        });

        if (!produtoExistente) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }

        await prisma.produto.delete({
            where: { id: Number(id) }
        });

        return res.status(200).json({ 
            message: 'Produto deletado com sucesso!' 
        });
    } catch (error) {
        console.error("Erro ao deletar produto:", error);
        return res.status(500).json({ error: 'Erro ao deletar produto' });
    }
});

// Rota para health check (útil para deploy)
app.get('/health', (req: Request, res: Response) => {
  return res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString() 
  });
});

// Middleware para rotas não encontradas
app.use(notFoundMiddleware);

// Inicia o servidor



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log("📋 Endpoints disponíveis:");
  console.log("   GET  /produtos     - Listar todos os produtos");
  console.log("   GET  /produtos/:id - Buscar produto por ID");
  console.log("   POST /produtos     - Criar novo produto");
  console.log("   PUT  /produtos/:id - Atualizar produto");
  console.log("   DELETE /produtos/:id - Deletar produto");
  console.log("   GET  /health       - Health check do servidor");
});