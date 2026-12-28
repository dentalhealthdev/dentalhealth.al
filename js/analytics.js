(function () {
  var PHONE_WHATSAPP_SEND_TO = 'AW-18428427408/E-EHCPvM8ccdEJD5rdNE';
  var EMAIL_SEND_TO = 'AW-18428427408/HcgHCIy88dYdEJD5rdNE';

  function reportTrackingError(operation, error) {
    var message = error instanceof Error ? error.message : String(error);
    if (window.console && typeof window.console.error === 'function') {
      window.console.error('[Dental Health] ' + operation + ': ' + message);
    }
  }

  function trackGoogleEvent(name, params) {
    try {
      if (typeof window.gtag !== 'function') throw new Error('Google tag is unavailable');
      window.gtag('event', name, params);
    } catch (error) {
      reportTrackingError('reporting Google ' + name, error);
    }
  }

  function trackMetaEvent(name, params) {
    try {
      if (typeof window.fbq !== 'function') throw new Error('Facebook pixel is unavailable');
      if (params) window.fbq('track', name, params);
      else window.fbq('track', name);
    } catch (error) {
      reportTrackingError('reporting Facebook ' + name, error);
    }
  }

  function trackContactClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var link = target.closest('[data-track-contact], [data-track-ads-contact]');
    if (!link) return;

    var method = link.getAttribute('data-track-contact');
    if (method) {
      trackMetaEvent('Contact');
      trackGoogleEvent('contact_click', { send_to: 'analytics', method: method });
    } else {
      method = link.getAttribute('data-track-ads-contact');
    }

    var destination;
    if (method === 'email') destination = EMAIL_SEND_TO;
    else if (method === 'whatsapp' || method === 'phone') destination = PHONE_WHATSAPP_SEND_TO;
    else return;
    trackGoogleEvent('conversion', { send_to: destination, value: 10, currency: 'EUR' });
  }

  function trackViewContent(element) {
    var contentType = element.getAttribute('data-track-view-content');
    var contentName = element.getAttribute('data-track-view-name');
    if (!contentType || !contentName) return;

    trackMetaEvent('ViewContent', { content_name: contentName, content_type: contentType });
    trackGoogleEvent('view_content', { send_to: 'analytics', content_type: contentType, content_name: contentName });
  }

  function init() {
    document.addEventListener('click', trackContactClick);

    var viewContent = document.querySelector('[data-track-view-content]');
    if (viewContent) trackViewContent(viewContent);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
