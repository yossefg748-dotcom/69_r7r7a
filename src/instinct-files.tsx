/*
 * Local stand-in for the @instinct/files runtime.
 *
 * The site normally runs inside Instinct's file runtime, which supplies the
 * router, device storage and the little presentational helpers. This file
 * reimplements just the pieces the project imports so the same source builds
 * and runs with plain Vite + React on any machine.
 *
 * What works locally: the whole site, the look settings, the corridor and the
 * birds. What does not: sending a look back to the owner through the runtime
 * (the button reports that instead of sending).
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

type AnyProps = Record<string, unknown> & { children?: React.ReactNode };

const FileContext = createContext<{ isOwnerUser: boolean }>({ isOwnerUser: true });

export function FileRouter({ children }: { children?: React.ReactNode }) {
  return <div className="instinct-file">{children}</div>;
}

export function useFileContext() {
  return useContext(FileContext);
}

export function useLocalState<T>(
  key: string,
  initial: T,
): [T, (value: T) => void, { ready: boolean }] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) setValue(JSON.parse(raw) as T);
    } catch {
      /* first run, or storage blocked */
    }
    setReady(true);
  }, [key]);

  const set = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* stays in memory */
      }
    },
    [key],
  );

  return [value, set, { ready }];
}

type WakeStatus = 'idle' | 'sending' | 'accepted' | 'error';

export function useWakeAgent() {
  const [status, setStatus] = useState<WakeStatus>('idle');
  const [message, setMessage] = useState('');

  const wakeAgent = useCallback(async (_payload: unknown) => {
    setStatus('error');
    setMessage('Sending a look back needs the Instinct runtime. Locally the setting is saved in this browser only.');
  }, []);

  return {
    status,
    message,
    busy: status === 'sending',
    canRetry: false,
    retry: () => setStatus('idle'),
    wakeAgent,
  };
}

export function Paragraph(props: AnyProps) {
  const { children, ...rest } = props;
  return <p {...rest}>{children}</p>;
}

export function Caption(props: AnyProps) {
  const { children, ...rest } = props;
  return <figcaption {...rest}>{children}</figcaption>;
}

export function Closing(props: AnyProps) {
  const { children, ...rest } = props;
  return <p {...rest}>{children}</p>;
}

export function TextLink(props: AnyProps) {
  const { children, ...rest } = props;
  return <a {...rest}>{children}</a>;
}

export function Facts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="if-facts">
      {items.map((item) => (
        <div key={item.label} className="if-fact">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FileCard(props: AnyProps) {
  const { children, ...rest } = props;
  return <div {...rest}>{children}</div>;
}
