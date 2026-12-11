"""Build the current frontend into a signed, self-contained APK using the Android SDK.

Run the frontend production build first. Set JAVA_HOME, ANDROID_HOME and
DEXARENA_STORE_PASSWORD, then run build.py --keystore PATH --output DexArena.apk.
The PKCS12 key alias is dexarena. Keep the keystore for subsequent app updates.
"""
import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
WEB = HERE.parent / "frontend" / "build"


def run(*args):
    subprocess.run(list(map(str, args)), check=True)


def stage_assets(assets):
    manifest = json.loads((WEB / "asset-manifest.json").read_text(encoding="utf-8"))
    css, js = (manifest["files"][key] for key in ("main.css", "main.js"))
    shutil.copytree(WEB / "static", assets / "static", ignore=shutil.ignore_patterns("*.map"))
    shutil.copytree(WEB / "original", assets / "original")
    shutil.copytree(HERE / "fonts", assets / "fonts")
    shutil.copy2(HERE / "device.js", assets)
    # Use only local resources. The hosted preview's analytics and editor scripts
    # have no role in the APK and would require a network connection.
    page = f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'">
<meta name="theme-color" content="#090d16"><title>DexArena</title>
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="{css}">
<script defer src="/device.js"></script><script defer src="{js}"></script>
</head><body><div id="root"></div></body></html>
"""
    (assets / "index.html").write_text(page, encoding="utf-8")


def build(tmp, keystore, output):
    sdk = Path(os.environ["ANDROID_HOME"])
    sdk_tools = sdk / "build-tools" / "36.0.0"
    android = sdk / "platforms" / "android-36" / "android.jar"
    jdk = Path(os.environ["JAVA_HOME"]) / "bin"
    ext = ".exe" if os.name == "nt" else ""
    java, javac = (jdk / (name + ext) for name in ("java", "javac"))
    aapt, align = (sdk_tools / (name + ext) for name in ("aapt2", "zipalign"))
    signer = sdk_tools / "lib" / "apksigner.jar"

    stage_assets(tmp / "assets")
    res = tmp / "res"
    shutil.copytree(HERE / "res", res)
    (res / "drawable-nodpi").mkdir()
    shutil.copy2(WEB / "original" / "o001-front.png", res / "drawable-nodpi" / "mossplod.png")
    run(aapt, "compile", "--dir", res, "-o", tmp / "res.zip")
    apk = tmp / "base.apk"
    run(aapt, "link", "-o", apk, "-I", android, "--manifest", HERE / "AndroidManifest.xml",
        tmp / "res.zip")
    classes, dex = tmp / "classes", tmp / "dex"
    classes.mkdir()
    dex.mkdir()
    bootclasspath = os.pathsep.join(map(str, [android, sdk_tools / "core-lambda-stubs.jar"]))
    run(javac, "-encoding", "UTF-8", "-source", "8", "-target", "8", "-bootclasspath", bootclasspath,
        "-d", classes, HERE / "src" / "ArenaActivity.java")
    run(java, "-cp", sdk_tools / "lib" / "d8.jar", "com.android.tools.r8.D8",
        "--min-api", "26", "--lib", android, "--output", dex, *classes.rglob("*.class"))
    # Android's AssetManager requires forward slashes, including when built on Windows.
    with zipfile.ZipFile(apk, "a") as archive:
        archive.write(dex / "classes.dex", "classes.dex", zipfile.ZIP_DEFLATED)
        for file in sorted((tmp / "assets").rglob("*")):
            if file.is_file():
                compression = zipfile.ZIP_STORED if file.suffix in {".png", ".woff2"} else zipfile.ZIP_DEFLATED
                archive.write(file, file.relative_to(tmp).as_posix(), compression)
    aligned = tmp / "aligned.apk"
    run(align, "-f", "4", apk, aligned)
    signed = tmp / "signed.apk"
    run(java, "-jar", signer, "sign", "--ks", keystore, "--ks-key-alias", "dexarena",
        "--ks-pass", "env:DEXARENA_STORE_PASSWORD", "--v4-signing-enabled", "false", "--out", signed, aligned)
    run(java, "-jar", signer, "verify", "--verbose", signed)
    run(align, "-c", "4", signed)
    output.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(signed, output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--keystore", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="dexarena-apk-") as work:
        build(Path(work), args.keystore, args.output)
