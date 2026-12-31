# Snippy Mobile

Rede social mobile-first de vídeos curtos.

## Projeto Firebase conectado

O aplicativo está configurado para o projeto Firebase **redesocial1-1f089**.

- Authentication: cadastro e login por e-mail/senha.
- Cloud Firestore: perfis, feed e curtidas.
- Cloud Storage: upload de vídeos MP4, WebM e MOV (até 100 MB).

A configuração Web do Firebase fica no `app.js`. Ela identifica o projeto, mas não substitui a ativação dos serviços nem a publicação das regras.

## Configuração obrigatória no Firebase Console

Abra https://console.firebase.google.com/project/redesocial1-1f089/overview

1. **Authentication:** abra Authentication > Sign-in method > Email/Password e habilite Email/Password.
2. **Domínios autorizados:** em Authentication > Settings > Authorized domains, confirme `yohanzx2555-cloud.github.io`. Adicione o domínio se estiver ausente.
3. **Firestore:** crie o banco Cloud Firestore (edição Standard; ID `(default)`). Depois abra Rules, copie o conteúdo integral de `firestore.rules` deste repositório e clique em Publish.
4. **Storage:** habilite o Cloud Storage no mesmo projeto. Abra Rules, copie o conteúdo integral de `storage.rules` e clique em Publish.
5. **Verifique o bucket:** o app usa `redesocial1-1f089.firebasestorage.app`. O bucket selecionado no Console deve corresponder a esse nome.

## Publicar o site

O GitHub Actions publica automaticamente a branch `main` no GitHub Pages. Em Settings > Pages, selecione **GitHub Actions** como fonte de publicação.

URL do site: https://yohanzx2555-cloud.github.io/snippy-mobile/

Acompanhe a publicação em https://github.com/yohanzx2555-cloud/snippy-mobile/actions

## Teste de funcionamento

Depois de concluir a configuração do Firebase:

1. Abra o site e crie uma conta de teste com e-mail e senha.
2. Confirme que o perfil aparece e que o login continua após atualizar a página.
3. Publique um vídeo MP4 pequeno (menos de 100 MB).
4. Confirme que o vídeo aparece no feed e no perfil.
5. Teste curtir e descurtir.
6. Teste em uma janela anônima: o feed e os perfis exigem autenticação.

## Segurança e limitações

- As regras limitam a leitura a usuários autenticados, restringem gravações de perfil e curtidas e limitam uploads a vídeos do próprio usuário.
- Não há painel de moderação, denúncia, bloqueio, comentários ou seguir funcional nesta versão.
- A chave `apiKey` do Firebase Web é identificador público do projeto, não uma senha. Restrinja-a por HTTP referrer no Google Cloud e aplique cotas; nunca publique chaves de service account.
- Antes de abrir ao público, teste as regras no Firebase Emulator, configure orçamento/alertas e publique política de privacidade e termos de uso.
- As regras deste repositório só passam a valer no Firebase depois de serem publicadas no Console ou implantadas por CLI autenticada.

