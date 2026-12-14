import type { ReactElement } from 'react';

interface LoaderProps {
  label?: string;
}

export default function Loader({ label = 'Loading...' }: LoaderProps): ReactElement {
  return (
    <div className="loader-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}
