# Snippy Mobile

Rede social de vídeos curtos com interface mobile-first, feita para funcionar bem em celulares Android e iPhone.

## Recursos
- Feed vertical com reprodução de vídeos.
- Cadastro e login por e-mail/senha (Firebase Authentication).
- Perfil com bio e vídeos publicados.
- Pesquisa de usuários.
- Upload de vídeos MP4, WebM e MOV para Firebase Storage.
- Curtidas e navegação inferior adaptada a telas pequenas.

## Firebase
O projeto usa o Firebase web config do projeto `redesocial1-1f089` já fornecido pelo proprietário. A configuração web é pública por natureza; nunca coloque chaves privadas de service account no navegador.

No [Firebase Console](https://console.firebase.google.com/project/redesocial1-1f089/overview):
1. Ative Authentication > Sign-in method > Email/Password.
2. Crie/ative o Cloud Firestore.
3. Ative Firebase Storage e confirme o bucket `redesocial1-1f089.firebasestorage.app`.
4. Publique os arquivos `firestore.rules` e `storage.rules` nas respectivas áreas de regras.

## Publicação no GitHub Pages
O workflow em `.github/workflows/pages.yml` publica o site estático na raiz do Pages. Em Settings > Pages, selecione **GitHub Actions** como Build and deployment source.

URL esperada: https://yohanzx2555-cloud.github.io/snippy-mobile/

## Observações
Este é um primeiro lançamento funcional, mas não deve ser considerado pronto para produção sem testes de segurança, moderação, proteção contra abuso, política de privacidade e endurecimento das regras. O recurso de seguir e comentários ainda não está ativo. Para ler o feed e publicar, o usuário precisa estar autenticado e os serviços Firebase precisam estar ativados.
