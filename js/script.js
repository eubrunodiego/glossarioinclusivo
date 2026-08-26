// Seleciona o botão do menu e o container principal
const btnAddVerbete = document.getElementById('btn-add-verbete');
const containerDinamico = document.getElementById('conteudo-dinamico');

// =========================================================================
// 1. CARREGAR O FORMULÁRIO DINAMICAMENTE
// =========================================================================
btnAddVerbete.addEventListener('click', () => {
    
    // Remove a classe para esconder o conteúdo atual suavemente
    containerDinamico.classList.remove('mostrar');
    
    // Busca o arquivo HTML do formulário
    fetch('verbetes/add_verbetes.html')
        .then(response => {
            if (!response.ok) {
                throw new Error('Erro ao carregar o arquivo.');
            }
            return response.text(); 
        })
        .then(html => {
            // Aguarda 300ms para a transição de "saída" terminar antes de injetar
            setTimeout(() => {
                containerDinamico.innerHTML = html;
                
                // Aguarda 50ms para o navegador processar o HTML antes de animar a entrada
                setTimeout(() => {
                    containerDinamico.classList.add('mostrar');
                }, 50);
                
            }, 300);
        })
        .catch(error => {
            console.error('Erro:', error);
            containerDinamico.innerHTML = '<p>Erro ao carregar o formulário.</p>';
            containerDinamico.classList.add('mostrar');
        });
});

// =========================================================================
// 2. FECHAR O FORMULÁRIO
// =========================================================================
// Usamos o document porque o botão "Cancelar" é carregado dinamicamente
document.addEventListener('click', function(event) {
    if (event.target && event.target.id === 'btn-fechar-form') {
        
        containerDinamico.classList.remove('mostrar'); // Oculta suavemente
        
        // Remove o HTML do formulário da tela após a transição terminar (500ms)
        setTimeout(() => {
            containerDinamico.innerHTML = '';
        }, 500);
    }
});

// =========================================================================
// 3. ENVIAR DADOS PARA O BANCO DE DADOS (VIA PHP)
// =========================================================================
document.addEventListener('submit', function(event) {
    
    // Verifica se o formulário que disparou o evento é o nosso
    if (event.target && event.target.id === 'form-adicionar-verbete') {
        event.preventDefault(); // Impede a página de recarregar
        
        // Coleta os valores digitados nos inputs
        const dados = {
            nome_verbete: document.getElementById('input-nome').value,
            resumo_verbete: document.getElementById('input-resumo').value,
            url_verbete: document.getElementById('input-url').value,
            thumbnail: document.getElementById('input-thumbnail').value
        };

        // Envia os dados para a API no back-end
        fetch('db/salvar_verbete.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dados)
        })
        .then(response => response.json())
        .then(data => {
            if (data.mensagem) {
                alert(data.mensagem); // Exibe mensagem de sucesso
                carregarListaVerbetes(); // Atualiza o select com o novo verbete
                event.target.reset(); // Limpa os campos
                
                // Opcional: Simula um clique no botão de fechar para ocultar o formulário
                document.getElementById('btn-fechar-form').click();
            } else {
                alert("Erro: " + data.erro);
            }
        })
        .catch(error => {
            console.error('Erro na requisição:', error);
            alert("Erro de comunicação com o servidor.");
        });
    }
});

// =========================================================================
// 4. CARREGAR E EXIBIR LISTA DE VERBETES NA PESQUISA
// =========================================================================

// --- Função Centralizada para exibir o verbete (Reaproveitável) ---
function exibirVerbete(idEscolhido) {
    if (!idEscolhido) return;
    
    const containerDinamico = document.getElementById('conteudo-dinamico');
    containerDinamico.classList.remove('mostrar'); // Oculta o container atual
    
    // 1. Busca o molde HTML
    fetch('verbetes/show_verbetes.html')
        .then(response => response.text())
        .then(html => {
            containerDinamico.innerHTML = html;
            
            // 2. Busca os dados no banco
            return fetch(`db/obter_verbete.php?id=${encodeURIComponent(idEscolhido)}`);
        })
        .then(response => response.json())
        .then(dados => {
            // 3. Preenche o molde HTML
            document.getElementById('show-nome').innerText = dados.nome_verbete;
            document.getElementById('show-resumo').innerText = dados.resumo_verbete;
            document.getElementById('show-data').innerText = "Cadastrado em: " + dados.create_time;
            
            const linkUrl = document.getElementById('show-url');
            if (dados.url_verbete && dados.url_verbete.trim() !== "") {
                linkUrl.href = dados.url_verbete;
                linkUrl.style.display = 'inline-block';
            }
            
            const imgContainer = document.getElementById('show-thumbnail-container');
            if (dados.thumbnail && dados.thumbnail.trim() !== "") {
                imgContainer.innerHTML = `<img src="${dados.thumbnail}" alt="Ilustração" style="max-width: 100%; border-radius: 8px;">`;
            }
            
            setTimeout(() => { containerDinamico.classList.add('mostrar'); }, 100);
        })
        .catch(erro => console.error('Erro ao exibir verbete:', erro));
}

// --- Lógica do Select Suspense (Antiga) ---
function carregarListaVerbetes() {
    fetch('db/listar_verbetes.php')
        .then(response => response.json())
        .then(lista => {
            const select = document.getElementById('select-verbetes');
            if (select) {
                select.innerHTML = '<option value="">Selecione um verbete para visualizar...</option>';
                lista.forEach(item => {
                    select.innerHTML += `<option value="${item.id}">${item.nome_verbete}</option>`;
                });
            }
        });
}
document.addEventListener('DOMContentLoaded', carregarListaVerbetes);

document.addEventListener('change', function(event) {
    if (event.target && event.target.id === 'select-verbetes') {
        exibirVerbete(event.target.value);
        event.target.value = ""; // Reseta o select
    }
});


// =========================================================================
// 5. NOVA FUNCIONALIDADE: AUTO-COMPLETAR NA PESQUISA
// =========================================================================
const inputPesquisa = document.getElementById('input-pesquisa');
const listaResultados = document.getElementById('lista-resultados');

if (inputPesquisa && listaResultados) {
    
    // Escuta tudo que é digitado no input
    inputPesquisa.addEventListener('input', function() {
        const termo = this.value.trim(); // Pega o que foi digitado

        // Só busca se tiver 3 ou mais caracteres
        if (termo.length >= 3) {
            fetch(`db/pesquisar_verbetes.php?q=${encodeURIComponent(termo)}`)
                .then(response => response.json())
                .then(dados => {
                    listaResultados.innerHTML = ''; // Limpa os resultados antigos
                    
                    if (dados.length > 0) {
                        // Cria os itens da lista para cada resultado
                        dados.forEach(item => {
                            const li = document.createElement('li');
                            li.textContent = item.nome_verbete;
                            li.style.padding = '10px';
                            li.style.cursor = 'pointer';
                            li.style.borderBottom = '1px solid #eee';
                            
                            // Adiciona efeito de hover (visualização ao passar o mouse)
                            li.addEventListener('mouseover', () => li.style.background = '#f5f5f5');
                            li.addEventListener('mouseout', () => li.style.background = '#fff');

                            // Ao clicar no resultado, exibe o verbete!
                            li.addEventListener('click', () => {
                                inputPesquisa.value = ''; // Limpa o input
                                listaResultados.style.display = 'none'; // Esconde a lista
                                exibirVerbete(item.id); // Exibe o conteúdo completo usando a função que unificamos
                            });
                            
                            listaResultados.appendChild(li);
                        });
                        listaResultados.style.display = 'block'; // Mostra a lista
                    } else {
                        // Se não achar nada
                        listaResultados.innerHTML = '<li style="padding: 10px; color: #888;">Nenhum verbete encontrado...</li>';
                        listaResultados.style.display = 'block';
                    }
                })
                .catch(erro => console.error("Erro na busca:", erro));
        } else {
            // Se tiver menos de 3 caracteres, esconde a lista
            listaResultados.style.display = 'none';
        }
    });

    // Se o usuário clicar fora do campo de busca, esconde a lista para não atrapalhar
    document.addEventListener('click', function(event) {
        if (!inputPesquisa.contains(event.target) && !listaResultados.contains(event.target)) {
            listaResultados.style.display = 'none';
        }
    });
}