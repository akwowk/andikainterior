import { renderToString } from 'react-dom/server';
import AppRoot from './AppRoot';

export function renderPage(pathname: string) {
  return renderToString(<AppRoot pathname={pathname} />);
}
