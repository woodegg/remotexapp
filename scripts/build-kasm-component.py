#!/usr/bin/env python3
"""Build the experimental WSS component from checked archives in a fresh directory.

This never installs services or changes the running provider. Build dependencies
must already exist on an Ubuntu 24.04 amd64 or Alpine 3.24 build host.
Alpine ARM64 sanitizer tests require KASM_TEST_CXX=clang++ and compiler-rt.
"""
import argparse
import hashlib
import json
import os
import platform as host_platform
from pathlib import Path
import shlex
import shutil
import subprocess
import tarfile

ROOT = Path(__file__).resolve().parent.parent
COMPONENT = ROOT / 'third_party/kasm'
INPUTS = {
    'server.tar.gz': '478f4d6a973fc6f51cc5c711d37ff3ba30007792e481a7074cc5e5ce63f2eca1',
    'client.tar.gz': '325084abe7af9174812f06933a9f154d044b485254eda9f49ce511552a262420',
    'xorg.tar.xz': '1e016e2be1b5ccdd65eac3ea08e54bd13ce8f4f6c3fb32ad6fdac4e71729a90f',
}
SERVER = '17265facc40ab50db5740cdf0d12c61173edafc9'
CLIENT = '475ecfa5356579ef222983c7ce4619a7576a3bce'
LIBRARIES = {'libtbb.so.12':'libtbb12', 'libyuv.so.0':'libyuv0',
             'libcpuid.so.16':'libcpuid16', 'libfmt.so.9':'libfmt9',
             'libjpeg.so.8':'libjpeg-turbo8'}


def digest(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source, 'sha256').hexdigest()


def run(args, cwd, **kwargs):
    subprocess.run(args, cwd=cwd, check=True, **kwargs)


def extract(source, destination):
    destination.mkdir(parents=True, exist_ok=True)
    with tarfile.open(source) as archive:
        for member in archive.getmembers():
            parts = Path(member.name).parts[1:]
            if not parts:
                continue
            member.name = str(Path(*parts))
            archive.extract(member, destination, filter='data')


def selected_patches(transport):
    return [p for p in sorted((COMPONENT / 'patches').glob('*.patch')) if transport == 'udp' or 'optional-udp' not in p.name]


def source_path_flags(work):
    # __FILE__/assert strings survive --strip-debug. Normalize them at compile
    # time as well as debug paths; never edit a qualified binary afterwards.
    return ['-ffile-prefix-map=' + str(work.resolve()) + '=/usr/src/remotexapp-kasm']


def native_build_environment(work):
    result = dict(os.environ)
    flags = shlex.join(source_path_flags(work))
    for name in ['CFLAGS', 'CXXFLAGS']:
        # Autoconf uses these defaults only when the variables are unset.
        # Supplying just the map would otherwise silently disable -O2.
        result[name] = ' '.join(filter(None, [result.get(name, '-g -O2'), flags]))
    return result


def build(inputs, work, platform='ubuntu', transport='wss'):
    work.mkdir(parents=True, exist_ok=False)
    server, client = work / 'server', work / 'client'
    extract(inputs / 'server.tar.gz', server)
    extract(inputs / 'client.tar.gz', client)
    extract(inputs / 'xorg.tar.xz', server / 'unix/xserver')
    for patch in selected_patches(transport):
        target = server if patch.name.startswith('000') or '-server-' in patch.name else client
        run(['patch', '--batch', '-p1', '-i', str(patch)], target)
    flags = shlex.join(source_path_flags(work))
    native_env = native_build_environment(work)
    # CMake's RelWithDebInfo already supplies its optimization/debug defaults.
    cmake_options = ['-DCMAKE_C_FLAGS=' + ' '.join(filter(None, [os.environ.get('CFLAGS', ''), flags])),
                     '-DCMAKE_CXX_FLAGS=' + ' '.join(filter(None, [os.environ.get('CXXFLAGS', ''), flags]))]
    if platform == 'alpine':
        cmake_options += ['-DCMAKE_POLICY_VERSION_MINIMUM=3.5', '-DENABLE_PAM=OFF']
    run(['cmake', '.', '-DBUILD_VIEWER=OFF', '-DENABLE_GNUTLS=OFF',
         '-DCMAKE_BUILD_TYPE=RelWithDebInfo', *cmake_options], server)
    run(['make', '-j4'], server)
    xorg = server / 'unix/xserver'
    run(['patch', '--batch', '-p1', '-i', str(server / 'unix/xserver21.patch')], xorg)
    run(['autoreconf', '-fi'], xorg)
    run(['./configure', '--disable-config-hal', '--disable-config-udev',
         '--disable-dri', '--disable-dri2', '--disable-kdrive', '--disable-static',
         '--disable-xephyr', '--disable-xinerama', '--disable-xnest', '--disable-xorg',
         '--disable-xvfb', '--disable-xwin', '--enable-glx', '--prefix=/opt/kasmweb',
         '--with-default-font-path=/usr/share/fonts/X11/misc,built-ins',
         '--without-dtrace', '--with-sha1=libcrypto', '--with-xkb-bin-directory=/usr/bin',
         '--with-xkb-output=/var/lib/xkb', '--with-xkb-path=/usr/share/X11/xkb'], xorg,
        env=native_env)
    # Only the standalone Xvnc binary is shipped. Alpine's static codec
    # archives are not PIC and cannot build the unused Xorg loadable module.
    module_options = ['libvnc_la_LTLIBRARIES='] if platform == 'alpine' else []
    run(['make', '-j4', *module_options], xorg)
    deps = work / 'dependencies'
    deps.mkdir()
    for name in ['package.json', 'package-lock.json']:
        shutil.copyfile(COMPONENT / name, deps / name)
    run(['npm', 'ci', '--ignore-scripts', '--no-audit', '--no-fund'], deps)
    shutil.copyfile(COMPONENT / 'client-entry.js', client / 'remotexapp-entry.js')
    shutil.copyfile(COMPONENT / 'clipboard-payload.mjs', client / 'core/clipboard-payload.mjs')
    shutil.copyfile(COMPONENT / 'server-messages.mjs', client / 'core/remotexapp-server-messages.mjs')
    shutil.copyfile(COMPONENT / 'udp.mjs', client / 'core/remotexapp-udp.mjs')
    shutil.copyfile(COMPONENT / 'latency.mjs', client / 'core/remotexapp-latency.mjs')
    shutil.copyfile(COMPONENT / 'clipboard-input.mjs', client / 'core/remotexapp-clipboard-input.mjs')
    shutil.copyfile(COMPONENT / 'clipboard-order.mjs', client / 'core/remotexapp-clipboard-order.mjs')
    shutil.copyfile(COMPONENT / 'native-input.mjs', client / 'core/remotexapp-native-input.mjs')
    run(['node', '--test', *[str(p) for p in sorted((COMPONENT / 'tests').glob('*.test.mjs'))]], client,
        env=dict(os.environ, KASM_CLIENT_SOURCE=str(client), KASM_SERVER_SOURCE=str(server), KASM_TRANSPORT=transport))
    env = dict(os.environ, NODE_PATH=str(deps / 'node_modules'))
    run([str(deps / 'node_modules/.bin/esbuild'), 'remotexapp-entry.js', '--bundle',
         '--define:REMOTEXAPP_UDP=' + ('true' if transport == 'udp' else 'false'),
         '--format=esm', '--target=es2022', '--loader:.bin=dataurl',
         '--outfile=' + str(work / 'client.js')], client, env=env)


def component_protocol(transport):
    prefix = 'kasm-routed-udp' if transport == 'udp' else 'kasm-wss'
    return prefix + '-clipboard-v4-committed-text'


def package(inputs, work, output, platform='ubuntu', transport='wss'):
    output.mkdir(parents=True, exist_ok=False)
    def copy(source, name):
        target = output / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        target.chmod(0o644)
    copy(work / 'server/unix/xserver/hw/vnc/Xvnc', 'bin/Xkasmvnc')
    (output / 'bin/Xkasmvnc').chmod(0o755)
    run(['strip', '--strip-debug', str(output / 'bin/Xkasmvnc')], work)
    copy(work / 'client.js', 'web/client.js')
    copy(COMPONENT / 'clipboard-payload.mjs', 'sources/clipboard-payload.mjs')
    copy(COMPONENT / 'server-messages.mjs', 'sources/server-messages.mjs')
    copy(COMPONENT / 'udp.mjs', 'sources/udp.mjs')
    copy(COMPONENT / 'latency.mjs', 'sources/latency.mjs')
    copy(COMPONENT / 'clipboard-input.mjs', 'sources/clipboard-input.mjs')
    copy(COMPONENT / 'clipboard-order.mjs', 'sources/clipboard-order.mjs')
    copy(COMPONENT / 'native-input.mjs', 'sources/native-input.mjs')
    for test in sorted((COMPONENT / 'tests').glob('*')):
        if test.suffix not in ('.mjs', '.cpp'):
            continue
        copy(test, 'sources/tests/' + test.name)
    copy(work / 'server/LICENSE.TXT', 'LICENSE.server.txt')
    copy(work / 'client/LICENSE.txt', 'LICENSE.client.txt')
    packages = {}
    for name, pkg in (LIBRARIES.items() if platform == 'ubuntu' else []):
        copy(Path('/usr/lib/x86_64-linux-gnu') / name, 'lib/' + name)
        copy(Path('/usr/share/doc') / pkg / 'copyright', 'notices/' + pkg + '.txt')
        packages[pkg] = subprocess.check_output(['dpkg-query', '-W', '-f=${Version}', pkg], text=True)
    copy(work / 'dependencies/node_modules/pako/LICENSE', 'notices/pako.txt')
    for name in INPUTS:
        copy(inputs / name, 'sources/' + name)
    for name in ['package.json', 'package-lock.json', 'client-entry.js']:
        copy(COMPONENT / name, 'sources/build/' + name)
    copy(Path(__file__), 'sources/build/build-kasm-component.py')
    patches = {}
    for patch in selected_patches(transport):
        copy(patch, 'sources/patches/' + patch.name)
        patches[patch.name] = digest(patch)
    if platform == 'alpine':
        packages = subprocess.check_output(['apk', 'info', '-v'], text=True).splitlines()
    source = {'status':'experimental-native-rich-clipboard-not-a-release', 'serverCommit':SERVER, 'clientCommit':CLIENT,
              'platform':platform, 'architecture':host_platform.machine(),
              'linkage':'dynamic; target runtime libraries required',
              'archives':INPUTS, 'patches':patches, 'runtimeLibraryPackages':packages,
              'clientDependencies':{'pako':'2.1.0'}, 'clientBuilder':{'esbuild':'0.20.1'},
              'nativeSourcePathPolicy':'compiler file-prefix-map to /usr/src/remotexapp-kasm',
              'transport':transport,
              'nativeTestCompiler':{
                  'command':os.environ.get('KASM_TEST_CXX', 'c++'),
                  'version':subprocess.check_output([os.environ.get('KASM_TEST_CXX', 'c++'), '--version'], text=True).splitlines()[0]},
              'scope':'Bounded native text/HTML/PNG clipboard; optional UDP=' + str(transport == 'udp') + '; integration qualification required; no file/folder transfer',
              'tools':{name:subprocess.check_output([name,'--version'],text=True).splitlines()[0]
                       for name in ['c++','cmake','node','npm']}}
    (output / 'SOURCE.json').write_text(json.dumps(source, indent=2)+'\n')
    files = {str(p.relative_to(output)):digest(p) for p in sorted(output.rglob('*')) if p.is_file()}
    manifest = {'schemaVersion':1, 'protocol':component_protocol(transport), 'serverCommit':SERVER,
                'clientCommit':CLIENT, 'binary':'bin/Xkasmvnc', 'client':'web/client.js', 'files':files}
    (output / 'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n')
    print('Kasm component manifest SHA256:', digest(output / 'manifest.json'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--inputs', required=True, type=Path)
    parser.add_argument('--work', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--platform', choices=['ubuntu', 'alpine'], default='ubuntu')
    parser.add_argument('--transport', choices=['wss', 'udp'], default='wss')
    args = parser.parse_args()
    inputs, work, output = (p.resolve() for p in [args.inputs,args.work,args.output])
    for name, expected in INPUTS.items():
        if digest(inputs / name) != expected:
            raise SystemExit('Source archive checksum mismatch: ' + name)
    if output.exists() or work.exists():
        raise SystemExit('Work and output directories must be new')
    build(inputs,work,args.platform,args.transport)
    package(inputs,work,output,args.platform,args.transport)


if __name__ == '__main__':
    main()
