// Versión iPhone (app web instalable): descargas mediante el menú Compartir de iOS.
(function () {
  if (window.Capacitor) return;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var standalone = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  var canShareFiles = false;
  try { canShareFiles = !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.txt', { type: 'text/plain' })] })); } catch (e) {}
  if (!standalone || !canShareFiles) return;

  // Recordar qué Blob hay detrás de cada URL blob: para compartirlo sin esperar.
  var blobs = new Map();
  var origCreate = URL.createObjectURL;
  URL.createObjectURL = function (obj) {
    var url = origCreate.apply(URL, arguments);
    if (obj instanceof Blob) blobs.set(url, obj);
    return url;
  };
  var origRevoke = URL.revokeObjectURL;
  URL.revokeObjectURL = function (url) { blobs.delete(url); return origRevoke.apply(URL, arguments); };

  var origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this, blob = blobs.get(a.href);
    if (a.hasAttribute('download') && blob) {
      var name = a.getAttribute('download') || 'archivo';
      var file = new File([blob], name, { type: blob.type || 'application/octet-stream' });
      navigator.share({ files: [file], title: name }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        alert('Para guardar el archivo tocá "Guardar en Archivos" en el menú Compartir.');
      });
      return;
    }
    return origClick.apply(this, arguments);
  };
})();
