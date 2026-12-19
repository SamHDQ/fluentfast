// signAndEditExecutable está desactivado (en este PC falla al descomprimir winCodeSign),
// así que el icono y los datos del .exe se ponen aquí con rcedit.
const path = require('node:path')
const rcedit = require('rcedit')

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return
  const { productFilename, version } = context.packager.appInfo
  await rcedit(path.join(context.appOutDir, `${productFilename}.exe`), {
    icon: path.join(context.packager.projectDir, 'build', 'icon.ico'),
    'file-version': version,
    'product-version': version,
    'version-string': { ProductName: productFilename, FileDescription: productFilename }
  })
}
