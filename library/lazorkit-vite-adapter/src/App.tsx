import './App.css'
import { AppProviders } from './component/ConnectionProvider';
import MainComponent from './component/main';

function App() {

  return (
    <AppProviders>
      <MainComponent />
    </AppProviders>
  )
}

export default App
