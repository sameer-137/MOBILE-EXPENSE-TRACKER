import { AppNavigator } from './navigation/AppNavigator';
import { AppProvider } from './store/AppContext';

export default function App() {
  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}
