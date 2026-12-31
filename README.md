# Snippy Mobile

Rede social mobile-first de vídeos curtos.

## Firebase conectado

Projeto: **redesocial1-1f089**.

- Firebase Authentication: cadastro e login por e-mail/senha.
- Cloud Firestore: perfis, publicações, feed e curtidas.
- **Não utiliza Firebase Storage.** Para publicar, cole um link HTTPS público direto cujo caminho termine em `.mp4`, `.webm` ou `.mov`, hospedado externamente.

## Configuração do Firebase

1. Abra https://console.firebase.google.com/project/redesocial1-1f089/overview
2. Em Authentication > Sign-in method, habilite Email/Password.
3. Em Authentication > Settings > Authorized domains, autorize `yohanzx2555-cloud.github.io`.
4. Crie o Cloud Firestore Standard com ID `(default)`.
5. Em Firestore > Rules, publique o conteúdo de `firestore.rules` deste repositório.
6. O Firebase Storage não é necessário para esta versão. Não é preciso criar bucket nem ativar o plano Blaze para o upload do Snippy, porque os vídeos são referenciados por URL externa.

## Publicar o site

O GitHub Actions publica a branch `main` no GitHub Pages. Em Settings > Pages, selecione GitHub Actions como fonte.

Site: https://yohanzx2555-cloud.github.io/snippy-mobile/

Acompanhe o deploy: https://github.com/yohanzx2555-cloud/snippy-mobile/actions

## Como publicar um vídeo

1. Hospede o vídeo em um serviço que forneça URL pública direta para o arquivo.
2. Copie o link HTTPS que termina em uma extensão de vídeo, por exemplo `.mp4`, `.webm` ou `.mov`.
3. No Snippy, abra Criar, cole o link, escreva uma legenda e publique. O aplicativo valida HTTPS e a extensão do arquivo, mas não consegue verificar o conteúdo remoto quando o servidor bloqueia requisições externas.

Links de páginas comuns do YouTube, TikTok e Instagram não são links diretos de arquivo e não são reproduzidos pelo player HTML do aplicativo. O serviço externo precisa permitir acesso público ao arquivo de vídeo.

## Limitações

- O Snippy não armazena nem faz upload dos arquivos de vídeo; o arquivo permanece no serviço externo. O player depende de o provedor permitir reprodução pública por HTTPS.
- A disponibilidade, velocidade, permissões e remoção dos vídeos dependem do provedor externo.
- Comentários e seguir usuários usam subcoleções protegidas do Firestore. As regras atualizadas em `firestore.rules` precisam estar publicadas no projeto Firebase.
- A chave de configuração Web do Firebase identifica o projeto e não é uma credencial administrativa. Nunca publique service-account keys.
- Teste cadastro, login, feed e curtidas com contas reais antes de divulgar o aplicativo.
