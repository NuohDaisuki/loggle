import { useState } from 'react'
import reactLogo from './assets/react.svg'
import './App.css'
import Button from './components/atoms/Button.tsx'
import Icon from './components/atoms/Icon';

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <Button 
        variant="b_confirm" 
        size="small"
        icon={<Icon type="i_home" size={16} />} 
        onClick={() => alert('내가 만들어쓰무니다!')}>
        홈으로
        </Button>
        <Button 
        variant="b_confirm" 
        size="small"
        icon={<Icon type="i_book" size={16} />} 
        onClick={() => alert('내가 만들어쓰무니다!')}>
        개발일지
        </Button>
        <Button 
        variant="b_confirm" 
        size="small"
        icon={<Icon type="i_help" size={16} />} 
        onClick={() => alert('내가 만들어쓰무니다!')}>
        help
        </Button>
        <Button 
        variant="b_confirm" 
        size="small"
        icon={<Icon type="i_mypage" size={16} />} 
        onClick={() => alert('내가 만들어쓰무니다!')}>
        마이페이지
        </Button>

        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App