import { Router } from 'express';
import * as bibliotecaController from '../controllers/bibliotecaController.js';

const router = Router();

// Rotas estáticas (devem vir antes de /:id)
router.get('/', bibliotecaController.listarConteudos);
router.get('/estatisticas', bibliotecaController.obterEstatisticas);
router.get('/sessoes', bibliotecaController.listarSessoes);

// Rotas de conteúdo específico
router.get('/:id', bibliotecaController.obterConteudoPorId);
router.post('/', bibliotecaController.salvarConteudo);
router.patch('/:id', bibliotecaController.atualizarConteudo);
router.delete('/:id', bibliotecaController.removerConteudo);

// Rotas de Avaliação (1:1 por conteúdo)
router.post('/:id/avaliacoes', bibliotecaController.adicionarAvaliacao);
router.put('/:id/avaliacao', bibliotecaController.adicionarAvaliacao);
router.delete('/:id/avaliacao', bibliotecaController.removerAvaliacaoPorConteudo);
router.delete('/avaliacoes/:idAvaliacao', bibliotecaController.removerAvaliacao);

// Rotas de Sessões (Histórico de visualizações)
router.post('/:id/sessoes', bibliotecaController.registrarSessao);
router.post('/sessoes/:idSessao/comentarios', bibliotecaController.adicionarComentarioSessao);
router.delete('/sessoes/:idSessao', bibliotecaController.removerSessao);

// Rotas de Temporadas e Episódios
router.post('/:id/temporadas', bibliotecaController.salvarTemporada);
router.patch('/episodios/:idEpisodio', bibliotecaController.atualizarEpisodio);

export default router;