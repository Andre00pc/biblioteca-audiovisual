// URL base da API do backend
const API_BASE = 'http://localhost:3000/api';

// Helper central: todas as chamadas à API passam por aqui
async function request(endpoint, options = {}) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        // headers vem depois de ...options para não ser sobrescrito por ele
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    // 409 = conflito (ex.: conteúdo já está na biblioteca). Não é erro, devolve null
    if (response.status === 409) {
        return null;
    }

    // Respostas sem corpo JSON viram null em vez de quebrar
    const data = await response.json().catch(() => null);

    // Anexa o status HTTP ao erro para quem chama poder tratar (ex.: 404)
    if (!response.ok) {
        const error = new Error(data?.erro || `Erro na requisição (${response.status})`);
        error.status = response.status;
        throw error;
    }

    return data;
}

export const api = {
    // ---------- Biblioteca ----------

    async listarConteudos() {
        return request('/biblioteca');
    },

    async listarComentarios() {
        return request('/biblioteca/comentarios');
    },

    // Devolve null se o conteúdo não estiver na biblioteca (404)
    async buscarConteudo(id) {
        try {
            return await request(`/biblioteca/${id}`);
        } catch (error) {
            if (error.status === 404) return null;
            throw error;
        }
    },

    // Busca o valor atual e inverte (o backend não tem endpoint de toggle)
    async alternarFavorito(id) {
        const atual = await this.buscarConteudo(id);
        if (!atual) return null;

        return request(`/biblioteca/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ favorito: !atual.favorito }),
        });
    },

    async mudarEstado(id, estado) {
        return request(`/biblioteca/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ status_biblioteca: estado }),
        });
    },

    // Os comentários e avaliação do conteúdo são apagados junto (cascade no banco)
    async removerConteudo(id) {
        return request(`/biblioteca/${id}`, {
            method: 'DELETE',
        });
    },

    // nota === null remove a nota; qualquer outro valor cria/atualiza
    async avaliarConteudo(id, nota) {
        if (nota === null) {
            try {
                await request(`/biblioteca/${id}/avaliacao`, {
                    method: 'DELETE',
                });
            } catch (error) {
                if (error.status !== 404) throw error;
            }
        } else {
            await request(`/biblioteca/${id}/avaliacao`, {
                method: 'PUT',
                body: JSON.stringify({ nota_pessoal: nota }),
            });
        }

        return this.buscarConteudo(id);
    },

    // ---------- Comentários da Avaliação ----------

    async registrarComentario(id, { data, comentario }) {
        return request(`/biblioteca/${id}/comentarios`, {
            method: 'POST',
            body: JSON.stringify({ data, comentario }),
        });
    },

    async removerComentario(idComentario) {
        return request(`/biblioteca/comentarios/${idComentario}`, {
            method: 'DELETE',
        });
    },

    // Devolve null se o conteúdo já estiver salvo (409)
    async adicionarConteudo(detalhes, estado) {
        return request('/biblioteca', {
            method: 'POST',
            body: JSON.stringify({
                ...detalhes,
                status_biblioteca: estado.status_biblioteca,
                favorito: estado.favorito,
            }),
        });
    },

    // ---------- TMDB ----------

    async buscarTmdb(q, tipo) {
        if (!q || !q.trim()) return { results: [] };

        const params = new URLSearchParams({ q: q.trim(), tipo });
        return request(`/tmdb/buscar?${params.toString()}`);
    },

    async detalhes(tipo, id) {
        return request(`/tmdb/${tipo}/${id}`);
    },

    async temporada(idSerie, numero) {
        return request(`/tmdb/serie/${idSerie}/temporada/${numero}`);
    },
};
