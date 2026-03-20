import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { ChatProvider } from './context/ChatContext.jsx'
import { UIProvider } from './context/UIContext.jsx'
import { VoiceProvider } from './context/VoiceContext.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SettingsProvider>
      <UIProvider>
        <VoiceProvider>
          <ChatProvider>
            <App />
          </ChatProvider>
        </VoiceProvider>
      </UIProvider>
    </SettingsProvider>
  </React.StrictMode>,
)
