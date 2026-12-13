set -eu
cd "$(dirname "$0")"
export PATH=/tmp/droid/android-15:$PATH
jar=/tmp/droid/android-34/android.jar
mkdir -p classes dex
cp -r ../game/dev-center/. assets/
sed -i 's@<script src="install.js"></script>@@;s@<link rel="manifest" href="./manifest.webmanifest">@@;s/Ambiente de desenvolvimento/Android · Sincronização/' assets/index.html
sed -i "s@target=\"_blank\"@target=\"_self\"@g;s@document.createElement('a');a.href=URL.createObjectURL.*1000)@document.createElement('a');window.prompt('export-plan',JSON.stringify(tasks,null,2))@;s/neste navegador/neste aplicativo/g;s/do navegador/do aplicativo/g;s/O teste abre em outra aba./Use Voltar para retornar à central./" assets/app.js
sed -i 's@<nav>@<button style="font-size:13px;margin-bottom:8px" onclick="prompt(\&quot;catalog-sync\&quot;,\&quot;\&quot;)">Sincronizar com GitHub</button><nav>@' assets/index.html
sed -i "s@base-zero-dev-center.zip@https://github.com/LuanMartineli/Base-zero/blob/main/game/dev-center/base-zero-dev-center.zip@g" assets/app.js
node --check assets/app.js
java -jar /tmp/droid/ecj-3.38.0.jar -8 -proc:none -classpath "$jar" -d classes Main.java Sync.java
d8 --min-api 29 --lib "$jar" --output dex classes/br/basezero/devcenter/*.class
aapt2 compile --dir res -o resources.zip
aapt2 link -I "$jar" --manifest AndroidManifest.xml -o unsigned.apk -A assets resources.zip
zip -qd unsigned.apk assets/base-zero-dev-center.zip
(cd dex && zip -q -0 ../unsigned.apk classes.dex)
zipalign -f 4 unsigned.apk aligned.apk
umask 077
sign="${SIGN_DIR:-$(pwd)/../.devcenter-sign}"
mkdir -p "$sign"
if [ ! -e "$sign/key.p12" ]; then
 openssl rand -hex 32 >"$sign/pass"
 keytool -genkeypair -alias devcenter -dname "CN=Base Zero Dev Center" -keyalg RSA -keysize 3072 -validity 10000 -keystore "$sign/key.p12" -storepass:file "$sign/pass"
fi
out=../game/BaseZero-DevCenter-1.2.apk
apksigner sign --ks "$sign/key.p12" --ks-pass file:"$sign/pass" --v4-signing-enabled false --out "$out" aligned.apk
apksigner verify --verbose --print-certs "$out"
aapt2 dump badging "$out" |head -14
unzip -Z1 "$out" |grep 'assets/builds/v.*html'|wc -l
sha256sum "$out"
