# Atlas Arquitetônico

Protótipo estático navegável, derivado do HTML fornecido. Sem build, serviços externos em execução, contas, banco ou publicação. PT / EN / ES.

## Acessar em outro computador

Destino previsto: repositório privado `mathrochab/atlas-arquitetonico`. O envio aguarda a criação do repositório, pois a integração conectada não possui permissão para criá-lo. Após o envio, a pasta completa ficará nesse repositório. Entre na sua conta GitHub no desktop ou no notebook para navegar pelos arquivos. Para baixar tudo, use **Code → Download ZIP**, extraia o arquivo e abra um terminal na pasta extraída. Também é possível clonar com `git clone https://github.com/mathrochab/atlas-arquitetonico.git`.

O GitHub guarda os arquivos; este repositório não publica o protótipo como site. Para interagir com ele, siga a abertura local abaixo.

## Abrir

Na pasta `atlas`, execute:

```sh
python3 -m http.server 3000
```

Abra `http://localhost:3000`. Mantenha a pasta `assets` junto de `index.html` e use o servidor local para evitar restrições do navegador ao protocolo `file://`.

## Experimentar

1. Clique/toque no globo ou pressione Enter nele. Arraste ou use as setas; aproxime com +/−, roda do mouse ou pinça. O botão Granja leva ao recorte local.
2. Passe o mouse ou dê foco em um ponto; clique ou pressione Enter para abrir a ficha.
3. Abra o projeto completo, percorra a galeria e visite o perfil. Voltar à exploração conserva orientação, cidade, zoom e ficha. Esc fecha a ficha; outro Esc sai e recupera a busca.
4. Busque `projeto residencial em Granja, Ceará`, `ventilação cruzada`, `Ana Exemplo` ou `Estúdio Sombra`. Troque entre PT/EN/ES.

Todos os projetos, autores, resultados e ilustrações são fictícios e identificados. O mapa é real, com pontos fictícios aproximados. Apenas Granja e Fortaleza têm recortes detalhados nesta demonstração.

## Verificação

Com Node e Playwright disponíveis e o servidor ligado:

```sh
node tests/flow.cjs
node tests/edge-cases.cjs
```

Os scripts usam Chromium em `/usr/bin/chromium` (ajuste `executablePath` para outra instalação). Não são dependências da aplicação. Cobrem notebook, 960×640, 390×844, teclado, toque emulado, pinça, busca, histórico e movimento reduzido.

Veja [decisões e limites](docs/DECISOES.md) e [registro de testes](docs/TESTES.md). Os arquivos recebidos foram preservados em `references/`.
