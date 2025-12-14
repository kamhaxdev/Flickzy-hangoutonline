import { useState, useEffect } from 'react';
import type { FC } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import LoadingScreen from '@/components/common/LoadingScreen';
import NavigationHistory from '@/components/navigation/NavigationHistory';
import RoomJoinHandler from '@/components/room/RoomJoinHandler';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/FirebaseAuthContext';
import { RoomProvider } from '@/contexts/RoomContext';
import FlickoChatbot from '@/components/chatbot/FlickoChatbot';
import routes from './routes';

const App: FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadingShown = sessionStorage.getItem('flickzy_loading_shown');
    if (loadingShown === 'true') {
      setIsLoading(false);
    }
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
    sessionStorage.setItem('flickzy_loading_shown', 'true');
  };

  if (isLoading) {
    return <LoadingScreen onLoadingComplete={handleLoadingComplete} />;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <RoomProvider>
          <Router>
            <RoomJoinHandler />
            <div className="flex flex-col min-h-screen">
              <Header />
              <NavigationHistory />
              <main className="flex-grow">
                <Routes>
                {routes.map((route, index) => (
                  <Route
                    key={index}
                    path={route.path}
                    element={route.element}
                  />
                ))}
              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <Toaster />
            <FlickoChatbot />
          </div>
        </Router>
      </RoomProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
