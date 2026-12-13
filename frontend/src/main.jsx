import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import store from './reduxconfig/Store.js'
import { Provider } from 'react-redux'
import { ToastProvider } from './shared/ToastProvider.jsx'


createRoot(document.getElementById('root')).render(<BrowserRouter>
  <Provider store = {store}>
    <ToastProvider><App /></ToastProvider>
  </Provider>
</BrowserRouter>)
