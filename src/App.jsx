import React, { useState } from "react"
import "./App.css"
import { BrowserRouter, Route, Switch } from "react-router-dom"
import "./style"
import Auth from "./components/auth/Auth"
const Layout = React.lazy(() => import("./container/layout"))

function App() {
  const [count, setCount] = useState(0)

  return (
    <Auth>
      <BrowserRouter>
        <React.Suspense>
          <Switch>
            <Route path="/" name="หน้าแรก" render={(props) => <Layout {...props} />} />
          </Switch>
        </React.Suspense>
      </BrowserRouter>
    </Auth>
  )
}

export default App
