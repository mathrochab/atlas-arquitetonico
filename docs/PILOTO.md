# Piloto do Atlas Arquitetônico

Comece com uma obra concluída do seu portfólio. Use **Preparar ficha de obra** na página inicial. A ficha reúne cidade, ano, autoria, decisões de projeto e até quatro fotos creditadas. Baixe o arquivo e envie-o em conversa privada à pessoa responsável pela revisão. O formulário prepara a entrega no navegador. A equipe inclui a obra no Atlas depois de aprovar a ficha.

Antes de incorporar uma obra, confirme a autoria, a habilitação profissional e a autorização de uso de cada foto. Confira se textos e imagens expõem clientes ou endereços. Cadastre o centro da cidade como ponto público. A curadoria é manual e não depende de uma conta no Atlas.

Para testar a primeira rodada, dê a cada participante uma tarefa de busca curta. Por exemplo, encontrar uma obra que use ventilação cruzada e identificar por que a solução foi adotada. Registre a busca digitada, o que encontrou e onde ficou em dúvida. Depois, peça a cada arquiteto convidado uma obra para testar também a preparação da ficha.

## Mensagem para enviar à equipe

> Estou montando um grupo pequeno para testar o Atlas Arquitetônico. A ideia é reunir obras construídas e mostrar como cada projeto respondeu ao lugar. Queria que você explorasse o Atlas e me contasse o que encontrou e o que sentiu falta. Se quiser contribuir, escolha uma obra concluída e prepare uma ficha com uma foto autorizada, crédito e duas ou três decisões de projeto. Eu te passo o acesso e revisamos a primeira ficha juntos.

## Curadoria e atualização

Mantenha as fichas recebidas e as imagens de obras reais fora do GitHub público. Trabalhe na pasta privada de publicação que contém `catalog.js` e `assets/`. Depois da revisão, use o utilitário local `tools/approve-project.py` com Pillow instalado.

```sh
python3 tools/approve-project.py /caminho/privado/dist /caminho/atlas-ficha.json \
  --slug nome-da-obra --city-center LAT LON
```

O utilitário incorpora as fotos em WebP e atualiza o catálogo. Publique a nova versão no ambiente privado. Quando houver fichas aprovadas, o catálogo de obras substitui os exemplos fictícios na exploração e na busca. As obras cadastradas aparecem no mapa por município. O mapa mundial carrega ruas e lugares conforme a navegação, usando OpenFreeMap com dados do OpenStreetMap. Granja é um atalho da demonstração.
