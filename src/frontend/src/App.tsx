import { TunerLayout } from './components/TunerLayout';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <TunerLayout />
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
