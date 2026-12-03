# Atlas Arquitetônico
**English: Architectural Atlas · Español: Atlas Arquitectónico**

**Proposta:** um atlas mundial de obras construídas, onde qualquer pessoa pode descobrir como um projeto respondeu a um lugar, e arquitetos podem publicar obras documentadas. O critério de entrada é a qualidade da documentação, não a fama do escritório.

## 1. Experiência de descoberta
- A primeira tela abre no globo, com tipografia monoespaçada, fundo claro e um único título: “Onde nasce o próximo projeto?”.
- Arrastar, tocar ou usar as setas gira o globo. Na primeira interação, o título sai sem deslocar a busca. Sem os rótulos laterais “360°” e “projeção ortográfica”. Em telas baixas, o globo encolhe para o título, o globo e a busca caberem na primeira vista; só a lista de resultados pode exigir rolagem.
- A busca por característica, lugar, arquiteto ou escritório leva do globo à ficha. Exemplo de referência: “Projeto residencial em Granja, Ceará”. Os resultados do primeiro HTML são fictícios; o lançamento precisa buscar em dados reais.
- Visitantes exploram, pesquisam, selecionam e abrem fichas sem conta. Começar com interface em português, inglês e espanhol; manter nomes originais de obras, lugares e autores. Expandir idiomas e a tradução dos textos das fichas conforme a comunidade crescer.

## 2. O que entra no piloto
- Obra executada, autoria e créditos, tipologia, cidade e país, ano, fotos autorizadas, contexto, decisões de projeto e aprendizados. Localização residencial aproximada por padrão.
- Apenas arquitetos verificados podem cadastrar projetos. Para o piloto, fazer verificação manual da habilitação no país e revisão editorial das fichas antes de publicar; a pesquisa continua aberta a todos.
- Validação inicial: selecionar 3 a 5 obras concluídas do seu portfólio, incluindo imagens liberadas. Não é necessário esperar outras cidades para provar que a busca por contexto já ajuda.

## 3. Piloto por convite
1. Publicar as primeiras fichas em ambiente de teste e pedir que o grupo fundador encontre uma referência sem instruções. Anotar a busca digitada, o resultado e onde o fluxo travou.
2. Convidar um grupo pequeno de amigos arquitetos. Cada um prepara uma obra bem documentada antes de convidar outros profissionais. Usar os contatos fora do Brasil para testar registro profissional, idioma e busca local, sem tentar cobrir o mundo inteiro de saída.
3. Abrir a exploração ao público quando a experiência estiver clara e houver fichas suficientes para sustentar buscas úteis. Medir pesquisas que encontram algo, fichas que chegam à publicação e profissionais que voltam para cadastrar outra obra.
4. Não cobrar no começo. Reavaliar receitas depois que houver uso recorrente, sem transformar a visibilidade de uma obra em prêmio para quem paga.

## Passo seguinte
Escolher as primeiras obras, reunir uma foto autorizada por obra e preencher a ficha padrão. O protótipo em HTML demonstra a exploração; ainda não tem login, cadastro, banco de dados ou publicação.


## Publicação leve: o que construir depois do protótipo

**Para o arquiteto:** um formulário em três passos: (1) obra, autoria e cidade; (2) uma capa e fotos com créditos e autorização; (3) um resumo e duas ou três soluções adotadas. Salvar como rascunho automaticamente; permitir completar informações complementares depois. Só perfis verificados enviam fichas para revisão. Não exigir PDF ou vídeo para publicar.

**Para o servidor:** guardar textos e as coordenadas públicas no banco; guardar imagens fora dele, num armazenamento próprio para arquivos. Depois de verificar a permissão de quem envia, o navegador sobe as fotos direto para esse armazenamento. Uma fila gera miniaturas e versões para celular e desktop em WebP, sem travar o formulário. Publicar só depois de validar e processar as mídias. Remover metadados de localização das imagens, manter o ponto de residências aproximado e impedir que arquivos não publicados fiquem acessíveis.

**Para quem navega:** a página inicial baixa só o básico para desenhar o globo. A consulta retorna pontos agrupados da área visível e uma página curta de resultados; a ficha carrega a galeria sob demanda. Não baixar o acervo todo quando alguém mexer no mapa. Distribuir as imagens por cache/CDN e indexar a busca por cidade, tipologia, autoria e características. Começar com busca textual e geográfica; acrescentar IA só onde ela melhorar buscas reais.

**Metas iniciais de teste, não resultados medidos:** primeira tela abaixo de 150 KB transferidos, sem fotos do catálogo; até 20 resultados por página; miniaturas na faixa de 50 KB quando a qualidade visual permitir. Validar em rede móvel, medir tempo até o primeiro resultado e medir quantos arquitetos terminam uma ficha no primeiro teste. Só aumentar infraestrutura quando esses dados mostrarem onde está o gargalo.
