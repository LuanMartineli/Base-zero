# Base Zero
A referência da publicação é sites/campanha/dist (V37). As versões em game e archive são de desenvolvimento. Não publique a pasta da central.
Para testar localmente use `python3 -m http.server 3000 --bind 127.0.0.1 --directory game` e abra http://localhost:3000/dev-center/.
O aplicativo 1.1 é offline. A compilação original usa ferramentas locais de Android em /tmp/droid. Para atualizar uma instalação existente, preserve a chave original fora do repositório. Uma chave nova gera uma assinatura incompatível.

## Dev Center 1.2 para Android
Abra Sincronizar com GitHub e crie no aparelho uma autorização fine-grained com validade limitada, somente para LuanMartineli/Base-zero e Contents em Read-only. Cole o token apenas no diálogo nativo do aplicativo. Ele é cifrado com Android Keystore. Para encerrar, desconecte no aplicativo e revogue no GitHub. Não compartilhe o token.
Ao iniciar o aplicativo, ele consulta game/dev-center/catalog.json na main. A sincronização baixa o catálogo e os arquivos HTML e JS de builds alterados. Ela preserva a cópia anterior se faltar algum download. O planejamento, a estrutura nativa e o site comercial continuam separados.
Para incluir uma versão, adicione a cópia de teste em game/dev-center/builds e registre-a em game/dev-center/data.js na linha adequada. Rode python3 make_catalog.py e envie os arquivos junto do catálogo. Confira os hashes antes de publicar. Somente pessoas de confiança devem escrever na main, pois a WebView executa o código do projeto. O backup ZIP da central é o histórico 1.1.
Para montar o APK use bash android/build.sh com SIGN_DIR absoluto apontando para o diretório seguro da chave. O diretório de ferramentas /tmp/droid contém build-tools 35 em android-15, android-34/android.jar e ecj-3.38.0.jar. O script usa Java 21, zip e Node.js.
