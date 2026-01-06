import { useState, useEffect } from 'react'
import BidwiserGame from './components/BidwiserGame'
import Login from './components/Login'
import { isAuthenticated } from './utils/config'
import './App.css'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(isAuthenticated());
  }, []);

  const handleLoginSuccess = (user) => {
    setIsLoggedIn(true);
  };

  return (
    <div className="App">
      {isLoggedIn ? (
        <BidwiserGame />
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
      {/* <BidwiserBotVisualizer /> */}
    </div>
  )
}

export default App
