# Atlas Arquitetônico

Protótipo estático navegável, derivado do HTML fornecido. Sem build, serviços externos em execução, contas, banco ou publicação. PT / EN / ES.

## Acessar em outro computador

A pasta completa está no repositório [mathrochab/atlas-arquitetonico](https://github.com/mathrochab/atlas-arquitetonico), criado como público pelo proprietário. Entre na sua conta GitHub no desktop ou no notebook para navegar pelos arquivos. Para baixar tudo, use **Code → Download ZIP**, extraia o arquivo e abra um terminal na pasta extraída. Também é possível clonar com `git clone https://github.com/mathrochab/atlas-arquitetonico.git`.

O GitHub guarda os arquivos; este repositório não publica o protótipo como site. Para interagir com ele, siga a abertura local abaixo.

## Abrir

Na pasta extraída ou clonada do projeto, execute:

```sh
python3 -m http.server 3000
```

Abra `http://localhost:3000`. Mantenha a pasta `assets` junto de `index.html` e use o servidor local para evitar restrições do navegador ao protocolo `file://`.

## Experimentar

1. Clique/toque no globo ou pressione Enter nele. Arraste ou use as setas; aproxime com +/−, roda do mouse ou pinça. O botão Granja leva ao recorte local.
2. Passe o mouse ou dê foco em um ponto; clique ou pressione Enter para abrir a ficha.
3. Abra o projeto completo, percorra a galeria e visite o perfil. Voltar à exploração conserva orientação, cidade, zoom e ficha. Esc fecha a ficha; outro Esc sai e recupera a busca.
4. Busque `projeto residencial em Granja, Ceará`, `ventilação cruzada`, `Ana Exemplo` ou `Estúdio Sombra`. Troque entre PT/EN/ES.

Todos os projetos, autores, resultados e ilustrações são fictícios e identificados. O mapa é real, com pontos fictícios aproximados. A base cartográfica é mundial. Os exemplos de projetos ficam em Granja e Fortaleza.

## Verificação

Com Node e Playwright disponíveis e o servidor ligado:

```sh
node tests/flow.cjs
node tests/edge-cases.cjs
node tests/layout-motion.cjs
```

Os scripts de fluxo, casos extremos e movimento bloqueiam o provedor de mapas para verificar o globo de reserva. Os scripts usam Chromium em `/usr/bin/chromium` (ajuste `executablePath` para outra instalação). Não são dependências da aplicação. Cobrem notebook, 960×640, 390×844, teclado, toque emulado, pinça, busca, histórico e movimento reduzido.

Veja [decisões e limites](docs/DECISOES.md) e [registro de testes](docs/TESTES.md). Os arquivos recebidos foram preservados em `references/`.

A composição foi refinada a partir da referência de 960 × 650. O teste `layout-motion.cjs` confere as coordenadas da referência, a continuidade do crescimento da esfera e o arraste direto da landing.

## Piloto por convite

A ficha de obra fica em [pilot.html](pilot.html). O guia de coleta, curadoria e convites está em [docs/PILOTO.md](docs/PILOTO.md).

O mapa interativo usa MapLibre GL JS 5.12.0 e a instância pública do [OpenFreeMap](https://openfreemap.org/), com dados do OpenStreetMap. O mesmo globo interativo aparece na página inicial e na exploração. Os detalhes são carregados conforme o zoom e dependem de internet e WebGL. Sem esses recursos, a busca e o globo local continuam disponíveis.
