# Passo Studio
Site estático com Firebase Authentication e Realtime Database no projeto postduct. A rotação usa o dia local. Os exemplos são fotos do Unsplash e os prompts usam seis roteiros editáveis.

## Ativar a nuvem
No [console](https://console.firebase.google.com/project/postduct/database/postduct-default-rtdb/rules), inclua a seção passoStudio de database.rules.json no objeto rules. Preserve regras de outros aplicativos. Confira se a raiz não libera acesso público, pois permissões se propagam aos filhos. Publique as regras. Cada usuário autenticado deve acessar somente a própria pasta.

Entre em Minha conta. Quando a pasta estiver vazia, o site pede confirmação para importar dados locais existentes. Os dados locais ficam no navegador após sair. Para atualizar entre dispositivos, use Minha conta e Atualizar da nuvem. A versão do catálogo impede sobrescrever uma edição concorrente.

O bundle firebase.js usa Firebase 11.10.0 com Authentication e Realtime Database. A configuração Web é pública. Não inclua senhas no código.

## Referências da biblioteca
As fotos e os trechos silenciosos de vídeo são exemplos de composição, selecionados sob a [licença do Pexels](https://www.pexels.com/license/). Cada exemplo tem créditos e links para os arquivos de origem em exemplos/creditos.js. Os exemplos de papel e tampa incluem cortes com movimento invertido. A animação do zíper foi criada para o Passo Studio. As referências não representam necessariamente o calçado cadastrado.
