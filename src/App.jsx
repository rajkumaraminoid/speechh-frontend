import { BrowserRouter } from 'react-router-dom';
import { UIProvider } from './context/UIContext';
import AppRoutes from './routes/AppRoutes';
import AuthGate from './components/layout/AuthGate';
import ErrorBoundary from './components/common/ErrorBoundary';

export default function App() {
  return (
    <BrowserRouter>
      <UIProvider>
        <AuthGate><ErrorBoundary><AppRoutes /></ErrorBoundary></AuthGate>
      </UIProvider>
    </BrowserRouter>
  );
}
