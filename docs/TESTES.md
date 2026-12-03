# Registro de verificação

Execução local com Chromium headless via Playwright e servidor Python em porta 3000.

## Fluxo principal (`tests/flow.cjs`)

Aprovado nas configurações 1366×768, 960×640, 390×844 com toque emulado e 1280×720 com `prefers-reduced-motion: reduce`:

- Título, globo e busca visíveis na primeira tela, sem transbordamento horizontal.
- Abertura pelo teclado, título ocultado e fechamento recuperando a busca.
- Rotação por setas, recorte local com nove tiles carregados e pontos focáveis.
- Resumo em foco, ficha, galeria com troca de imagem e perfil de escritório.
- Retorno da página e do perfil mantendo centro e zoom.
- PT/EN/ES, busca por Granja, busca por escritório, Fortaleza e estado vazio.
- Toque em pontos e pinça com eventos de toque do Chromium.
- Ausência de exceções JavaScript.

## Casos adicionais (`tests/edge-cases.cjs`)

- Arraste com ponteiro, hover, roda do mouse e controles de zoom.
- Foco contido no dialog durante navegação por Tab.
- Estilos computados confirmando ausência de animação/transição com movimento reduzido.
- Busca por característica em português, inglês e espanhol e por arquiteto fictício.
- Recuperação da exploração ao abrir o projeto a partir da lista do perfil.
- Abertura direta da rota do perfil e retorno ao projeto/mapa.
- Nenhum tile na landing e nenhuma requisição externa durante o fluxo.

Capturas de landing e ficha por viewport estão em `tests/*.png` no workspace. Foram inspecionadas visualmente as capturas de notebook e celular. A primeira tela soma aproximadamente 48 KB de arquivos sem compressão; não é uma medição de Lighthouse ou de rede móvel. Mapas e ilustrações carregam sob demanda; todos os assets somam aproximadamente 350 KB no disco.

## Não verificado

- Equivalência quadro a quadro com o GIF: só a referência estática estava disponível.
- Safari, Firefox, leitores de tela e aparelhos físicos com toque.
- Uso real em redes lentas, dados reais ou cartografia detalhada além das duas cidades demonstradas.
- Abertura direta por `file://`: o Chromium gerenciado bloqueou esse protocolo (`ERR_BLOCKED_BY_ADMINISTRATOR`). A abertura por servidor HTTP local foi verificada.
- Nenhum site foi publicado.

## Refinamento visual e movimento (`tests/layout-motion.cjs`)

- Conferência da posição e tamanho do globo e da busca contra a referência de 960 × 650.
- A esfera começa a animação no mesmo retângulo da landing, cresce em um estado intermediário e termina no tamanho ampliado.
- Arraste iniciado na landing abre a exploração e gira o mapa; os ponteiros são liberados ao terminar.
- Capturas atualizadas de notebook, celular, referência e movimento reduzido. `reference-960x650.png` mostra a composição final; `reference-exploration.png` mostra o estado ampliado.
- A espera dos tiles agora acompanha a decodificação das imagens, em vez de depender de uma pausa fixa de 500 ms.
