# Snippy Mobile

Rede social mobile-first de vídeos curtos, com autenticação e dados no Firebase.

## Firebase conectado

Projeto: **redesocial1-1f089**.

- Firebase Authentication: cadastro e login por e-mail/senha.
- Cloud Firestore: perfis, feed, curtidas, comentários e relacionamentos de seguir.
- **Firebase Storage removido do aplicativo.** Não existe importação nem chamada ao SDK de Storage.
- Publicações guardam somente uma URL HTTPS pública de vídeo; os arquivos ficam hospedados no provedor externo.

## Configuração necessária no Firebase

1. Abra https://console.firebase.google.com/project/redesocial1-1f089/overview
2. Em Authentication > Sign-in method, habilite Email/Password.
3. Em Authentication > Settings > Authorized domains, autorize `yohanzx2555-cloud.github.io`.
4. Crie Cloud Firestore Standard com ID `(default)`.
5. Em Firestore > Rules, publique exatamente o arquivo `firestore.rules` deste repositório.
6. Não é necessário criar bucket, configurar Storage Rules ou habilitar Blaze para a versão atual do Snippy.

## Publicar o site

Em GitHub > Settings > Pages, escolha **GitHub Actions** como fonte. O workflow em `.github/workflows/pages.yml` valida a sintaxe JavaScript e publica os arquivos estáticos da branch `main`.

Site: https://yohanzx2555-cloud.github.io/snippy-mobile/

Acompanhe as execuções: https://github.com/yohanzx2555-cloud/snippy-mobile/actions

## Publicar um vídeo

1. Hospede o arquivo em um serviço externo que permita reprodução pública por HTTPS.
2. Copie a URL direta do arquivo com caminho terminado em `.mp4`, `.webm` ou `.mov`.
3. No Snippy, abra **Criar**, cole o link, escreva uma legenda e publique.

Links de páginas do YouTube, TikTok ou Instagram não são URLs diretas de arquivos de vídeo. O aplicativo valida o protocolo HTTPS e a extensão do caminho, mas a reprodução também depende das permissões, CORS e suporte a vídeo do provedor externo.

## Recursos implementados no cliente

- Cadastro e login por e-mail/senha.
- Criação e leitura de perfis.
- Feed cronológico de vídeos por URL.
- Curtir e descurtir.
- Comentários.
- Pesquisa básica de perfis.
- Seguir e deixar de seguir.
- Edição de bio e logout.
- Layout responsivo para celular e desktop.

## Limitações e validação

- O Snippy não hospeda nem envia arquivos de vídeo. O serviço externo controla disponibilidade, velocidade e remoção dos arquivos.
- A pesquisa atual carrega até 100 perfis para filtrar no navegador; não é busca escalável para grandes comunidades.
- Não há mensagens privadas, notificações push, moderação, denúncias, recomendação algorítmica nem painel administrativo.
- As regras no arquivo precisam ser publicadas no Console do Firebase; commits no GitHub não as implantam automaticamente.
- Antes de divulgar publicamente, teste cadastro, login, feed, comentários, curtidas e seguir com contas reais e verifique as regras com o Firebase Emulator Suite.
- Nunca publique chaves de conta de serviço ou credenciais administrativas. A configuração Web do Firebase é identificador público do projeto; proteja o uso com regras e App Check.
