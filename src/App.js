// src/App.js
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { WalletContext } from './contexts/WalletContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Marketplace from './pages/Marketplace';
import UploadDocument from './pages/UploadDocument';
import DocumentDetail from './pages/DocumentDetail';
import RoyaltyDashboard from './pages/RoyaltyDashboard';
import Certificate from './components/Certificate';

// Import your custom theme provider
import { ThemeProvider as CustomThemeProvider } from './contexts/Themecontext';

function App() {
  const { account } = useContext(WalletContext);

  return (
    <CustomThemeProvider>
      <BrowserRouter>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/marketplace"
              element={account ? <Marketplace /> : <Navigate to="/" />}
            />
            <Route
              path="/upload"
              element={account ? <UploadDocument /> : <Navigate to="/" />}
            />
            <Route
              path="/document/:hash"
              element={account ? <DocumentDetail /> : <Navigate to="/" />}
            />
            <Route
              path="/royalties"
              element={account ? <RoyaltyDashboard /> : <Navigate to="/" />}
            />
            <Route
              path="/certificate/:id"
              element={<Certificate />}
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </CustomThemeProvider>
  );
}

export default App;