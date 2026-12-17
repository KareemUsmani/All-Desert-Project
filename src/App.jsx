import './App.css'
import Routes from './utils/Routes.jsx'
import { CartProvider } from './context/CartContext.jsx'

function App() {
  return (
    <CartProvider>
      <Routes />
    </CartProvider>
  )
}

export default App;