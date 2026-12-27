set -e
cd "$(dirname "$0")"; rm -rf out; mkdir -p out/classes
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
javac -nowarn --release 8 -cp $SDK -d out/classes src/cl/familia/casaenforma/*.java
dalvik-exchange --dex --min-sdk-version=26 --output=out/classes.dex out/classes
aapt package -f -M AndroidManifest.xml -S res -A assets -I $SDK -F out/unsigned.apk
(cd out && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 out/unsigned.apk out/aligned.apk
[ -f firma.keystore ] || keytool -genkeypair -keystore firma.keystore -storepass "$(cat clave.txt)" -keypass "$(cat clave.txt)" -alias casa -keyalg RSA -keysize 2048 -validity 10000 -dname CN=CasaEnForma
apksigner sign --ks firma.keystore --ks-pass file:clave.txt --out CasaEnForma.apk out/aligned.apk
apksigner verify --print-certs CasaEnForma.apk | head -2
