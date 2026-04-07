import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { DataProvider } from '@/context/DataContext';
import { AuthModal } from '@/components/AuthModal';
import { ActivityList } from '@/components/ActivityList';
import { ScheduleManager } from '@/components/ScheduleManager';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { Trophy, Calendar, List, User, LogOut, Menu, X } from 'lucide-react';
import './App.css';

const AppContent: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-[#248f24] text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-full">
                <Trophy className="h-6 w-6 text-[#248f24]" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold">TSV 1892 Heiligenrode</h1>
                <p className="text-xs text-green-100">100 Jahre Handball - Jubiläumsplaner</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4" />
                    <span>{user?.username}</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={logout}
                    className="border-white text-white hover:bg-white hover:text-[#248f24]"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Abmelden
                  </Button>
                </>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="border-white text-white hover:bg-white hover:text-[#248f24]"
                >
                  <User className="h-4 w-4 mr-2" />
                  Anmelden
                </Button>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#1f7a20] border-t border-green-400">
            <div className="px-4 py-3 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-2 text-sm py-2">
                    <User className="h-4 w-4" />
                    <span>{user?.username}</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full border-white text-white hover:bg-white hover:text-[#248f24]"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Abmelden
                  </Button>
                </>
              ) : (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setIsAuthModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full border-white text-white hover:bg-white hover:text-[#248f24]"
                >
                  <User className="h-4 w-4 mr-2" />
                  Anmelden
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#248f24] to-[#35cb34] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              100 Jahre Handball in Heiligenrode
            </h2>
            <p className="text-lg md:text-xl text-green-50 max-w-3xl mx-auto">
              Plane dein perfektes Jubiläumswochenende! Entdecke alle Aktivitäten, 
              erstelle deinen persönlichen Zeitplan und teile Ideen mit anderen.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-sm text-green-100">Freitag</span>
                <p className="font-semibold">Mittag - Abend</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-sm text-green-100">Samstag</span>
                <p className="font-semibold">Ganztägig</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-sm text-green-100">Sonntag</span>
                <p className="font-semibold">Vormittag - Abend</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="activities" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="activities" className="gap-2">
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Alle Aktivitäten</span>
              <span className="sm:hidden">Aktivitäten</span>
            </TabsTrigger>
            <TabsTrigger value="schedule" className="gap-2">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Mein Zeitplan</span>
              <span className="sm:hidden">Zeitplan</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="activities" className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-xl font-semibold mb-2 text-[#248f24]">
                Entdecke alle Aktivitäten
              </h3>
              <p className="text-gray-600 mb-6">
                Durchstöbere über 100 verschiedene Aktivitäten aus den Bereichen Sport, 
                Unterhaltung, Gastronomie, Kultur und mehr. Füge eigene Ideen hinzu und 
                kommentiere Vorschläge anderer!
              </p>
              <ActivityList />
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-xl font-semibold mb-2 text-[#248f24]">
                Mein persönlicher Zeitplan
              </h3>
              <p className="text-gray-600 mb-6">
                Erstelle deinen eigenen Zeitplan für das Jubiläumswochenende. 
                Wähle aus allen Aktivitäten aus und plane dein perfektes Wochenende.
              </p>
              <ScheduleManager />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-white font-semibold mb-3">TSV 1892 Heiligenrode</h4>
              <p className="text-sm">
                100 Jahre Handball-Tradition.<br />
                Ein Jahrhundert voller Leidenschaft, Teamgeist und Erfolge.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <button 
                    onClick={() => document.querySelector('[value="activities"]')?.dispatchEvent(new Event('click'))}
                    className="hover:text-white transition-colors"
                  >
                    Alle Aktivitäten
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => document.querySelector('[value="schedule"]')?.dispatchEvent(new Event('click'))}
                    className="hover:text-white transition-colors"
                  >
                    Mein Zeitplan
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Jubiläumswochenende</h4>
              <p className="text-sm">
                Freitag, Mittag bis Sonntag, Abend<br />
                Sportgelände TSV 1892 Heiligenrode
              </p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
            <p>© 2024 TSV 1892 Heiligenrode - Handballabteilung. Alle Rechte vorbehalten.</p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      
      {/* Toast notifications */}
      <Toaster position="top-right" />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
