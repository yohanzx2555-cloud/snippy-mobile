# Snippy

Aplicativo mobile-first de vídeos e fotos com publicação direta da galeria.

## Como publicar

1. Abra o Snippy no navegador do celular.
2. Toque no botão **+**.
3. Escolha fotos e vídeos da galeria (até 12 arquivos).
4. Escreva a legenda e toque em **Publicar no Snippy**.

## Sem Firebase Storage

O aplicativo atual não importa Firebase nem usa Firebase Storage. Os arquivos são guardados no IndexedDB do navegador, no aparelho em que foram publicados. Não é necessário bucket, Blaze, Authentication ou Firestore para testar a experiência local.

**Limitação:** as publicações são locais e não aparecem para outras pessoas nem em outros dispositivos. Limpar os dados do navegador pode apagá-las. Uma rede social multiusuário com arquivos compartilhados precisa de um serviço remoto de mídia (Firebase Storage, Supabase Storage, Cloudinary, S3 ou servidor próprio). Firestore não substitui armazenamento de vídeos.

## Recursos

- Seleção de fotos e vídeos da galeria com múltiplos arquivos.
- Pré-visualização e remoção antes de publicar.
- Feed vertical em tela cheia.
- Curtidas e comentários locais.
- Compartilhamento via menu nativo, quando suportado.
- Perfil local, edição de nome e pesquisa por legenda.
- PWA com shell offline.

Site: https://yohanzx2555-cloud.github.io/snippy-mobile/
Workflow: https://github.com/yohanzx2555-cloud/snippy-mobile/actions
