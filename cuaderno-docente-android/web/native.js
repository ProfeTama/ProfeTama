// Puente entre la app web y Android (Capacitor).
// En el navegador de Android (WebView) los enlaces de descarga y
// navigator.share no funcionan: acá se reemplazan por el menú
// "Compartir" del teléfono (Drive, WhatsApp, Gmail, Archivos...).
(function () {
  var Cap = window.Capacitor;
  if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;
  var P = Cap.Plugins || {};

  function toBase64(blob) {
    return new Promise(function (ok, fail) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1] || ''); };
      r.onerror = fail;
      r.readAsDataURL(blob);
    });
  }

  function safeName(name) {
    return String(name || 'archivo').replace(/[\\/:*?"<>|]+/g, '_');
  }

  async function shareFiles(files, title) {
    var uris = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var res = await P.Filesystem.writeFile({
        path: safeName(f.name),
        data: await toBase64(f),
        directory: 'CACHE'
      });
      uris.push(res.uri);
    }
    await P.Share.share({ title: title || files[0].name, files: uris, dialogTitle: 'Guardar o enviar' });
  }

  window.__saveFile = function (blob, filename) {
    var file = blob instanceof File ? blob : new File([blob], filename, { type: blob.type });
    return shareFiles([file], filename).catch(function (e) {
      if (!/cancel/i.test(String(e && e.message))) alert('No se pudo guardar el archivo: ' + (e && e.message || e));
    });
  };

  // Enlaces <a download href="blob:..."> → menú Compartir.
  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var href = this.href || '';
    if (this.hasAttribute('download') && /^(blob:|data:)/.test(href)) {
      var name = this.getAttribute('download') || 'archivo';
      fetch(href).then(function (r) { return r.blob(); })
        .then(function (b) { return window.__saveFile(b, name); });
      return;
    }
    return origClick.apply(this, arguments);
  };

  // navigator.share / canShare con archivos o texto.
  navigator.canShare = function (data) {
    return !!data && (!!(data.files && data.files.length) || !!data.text || !!data.url);
  };
  navigator.share = async function (data) {
    data = data || {};
    if (data.files && data.files.length) return shareFiles(Array.from(data.files), data.title);
    return P.Share.share({ title: data.title, text: data.text, url: data.url });
  };
})();
