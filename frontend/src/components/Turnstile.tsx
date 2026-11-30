import { useEffect, useRef, useState } from 'react';
import { authApi } from '../api/auth.api';

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi }
}
let scriptReady: Promise<void> | undefined;
function loadScript() {
  if (!scriptReady) {
    scriptReady = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { scriptReady = undefined; script.remove(); reject(new Error('Turnstile script')); };
      document.head.appendChild(script);
    });
  }
  return scriptReady;
}

export default function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let disposed = false;
    let widget: string | undefined;
    const failed = () => {
      if (!disposed) {
        onToken('');
        setError('Không tải được xác thực. Vui lòng tải lại trang.');
      }
    };
    void Promise.all([authApi.getTurnstileConfig(), loadScript()]).then(([response]) => {
      if (disposed || !container.current) return;
      const sitekey = response.data.data?.site_key;
      if (!sitekey || !window.turnstile) return failed();
      widget = window.turnstile.render(container.current, {
        sitekey, action: 'login', size: 'flexible', theme: 'light', language: 'vi',
        callback: (token: string) => { onToken(token); setError(''); },
        'expired-callback': () => onToken(''),
        'error-callback': failed,
      });
    }).catch(failed);
    return () => {
      disposed = true;
      if (widget !== undefined) window.turnstile?.remove(widget);
    };
  }, [onToken]);

  return <div>
    <div ref={container} className="w-full min-h-[65px]" />
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
  </div>;
}
